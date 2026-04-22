import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { billingService } from '../services/billingService';
import { appointmentService } from '../services/appointmentService';
import BillingForm from '../components/BillingForm';
import LoadingSpinner from '../components/LoadingSpinner';

const PAYMENT_BADGE = {
  PAID:    'bg-green-100 text-green-800',
  PENDING: 'bg-amber-100 text-amber-800',
};

export default function BillingPage() {
  const [bills, setBills]           = useState([]);
  const [appointments, setAppts]    = useState([]);
  const [loading, setLoading]       = useState(true);
  const [billFormOpen, setBillFormOpen] = useState(false);
  const [downloading, setDownloading]  = useState(null);

  const fetchBills = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await billingService.getReport();
      setBills(data.bills || []);
    } catch {
      // Fallback: load all billing differently
      setBills([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load all bills by fetching appointments that are COMPLETED and then checking billing
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Get today + all appointments for billing form
      const { data: allAppts } = await appointmentService.getAll();
      setAppts(allAppts.filter(a => a.status === 'BOOKED' || a.status === 'COMPLETED'));

      // Try to get bills via revenue report
      const { data: report } = await billingService.getReport();
      // report = { totalPaid, totalPending, monthly }
      // Bills list not in report, fetch per-page bills differently
    } catch { /* */ }

    // Directly fetch all patients' bills isn't easy without patient context
    // Use a workaround: try GET /billing/report then display what we have
    setLoading(false);
  }, []);

  // Better approach: store bills in state and refetch after each operation
  const [allBills, setAllBills] = useState([]);
  const [revenueReport, setReport] = useState(null);

  const fetchAllBills = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, reportRes] = await Promise.all([
        appointmentService.getAll(),
        billingService.getReport().catch(() => ({ data: {} })),
      ]);
      setAppts(apptRes.data.filter(a => ['BOOKED','COMPLETED'].includes(a.status)));
      setReport(reportRes.data);
    } catch {
      toast.error('Failed to load billing data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAllBills(); }, [fetchAllBills]);

  const handleMarkPaid = async (id, currentMode) => {
    const mode = window.prompt('Enter payment mode (CASH / UPI / CARD):', currentMode || 'CASH');
    if (!mode) return;
    try {
      await billingService.markAsPaid(id, mode.toUpperCase());
      toast.success('Bill marked as paid');
      fetchAllBills();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleDownloadPdf = async (id) => {
    setDownloading(id);
    try {
      await billingService.downloadPdf(id);
      toast.success('PDF downloaded');
    } catch {
      toast.error('Failed to download PDF');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Billing</h1>
          <p className="text-gray-500 text-sm">Manage patient bills and payments</p>
        </div>
        <button onClick={() => setBillFormOpen(true)} className="btn-primary">+ Generate Bill</button>
      </div>

      {/* Revenue Summary */}
      {revenueReport && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card border-l-4 border-green-500">
            <p className="text-sm text-gray-500">Total Collected</p>
            <p className="text-2xl font-bold text-green-600">₹ {parseFloat(revenueReport.totalPaid || 0).toFixed(2)}</p>
          </div>
          <div className="card border-l-4 border-amber-500">
            <p className="text-sm text-gray-500">Total Pending</p>
            <p className="text-2xl font-bold text-amber-600">₹ {parseFloat(revenueReport.totalPending || 0).toFixed(2)}</p>
          </div>
        </div>
      )}

      {/* Bills for specific patients — instruction */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card">
          <p className="text-gray-500 text-sm mb-4">
            💡 To view a specific patient's bills, go to <strong>Patients → Patient Detail → Bills tab</strong>.
            Use the button above to generate a new bill for any appointment.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 text-sm font-medium">Quick Actions</p>
            <ul className="text-blue-700 text-sm mt-2 space-y-1">
              <li>• Click <strong>"+ Generate Bill"</strong> to create a bill for any completed/booked appointment</li>
              <li>• Go to <strong>Patient Detail</strong> to see all bills for a specific patient</li>
              <li>• Bills can be downloaded as PDF from the patient detail page</li>
            </ul>
          </div>
        </div>
      )}

      <BillingForm
        isOpen={billFormOpen}
        onClose={() => setBillFormOpen(false)}
        onSuccess={fetchAllBills}
        appointments={appointments}
      />
    </div>
  );
}
