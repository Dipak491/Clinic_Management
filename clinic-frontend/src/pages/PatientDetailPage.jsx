import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { patientService } from '../services/patientService';
import { billingService } from '../services/billingService';
import { prescriptionService } from '../services/prescriptionService';
import LoadingSpinner from '../components/LoadingSpinner';
import AppointmentTable from '../components/AppointmentTable';

const TAB = { APPOINTMENTS: 'appointments', BILLING: 'billing', PRESCRIPTIONS: 'prescriptions' };
const PAYMENT_BADGE = {
  PAID:    'bg-green-100 text-green-800',
  PENDING: 'bg-amber-100 text-amber-800',
};

export default function PatientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient]       = useState(null);
  const [appointments, setAppts]    = useState([]);
  const [bills, setBills]           = useState([]);
  const [prescriptions, setPrescs]  = useState([]);
  const [tab, setTab]               = useState(TAB.APPOINTMENTS);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [pRes, aRes] = await Promise.all([
          patientService.getById(id),
          patientService.getHistory(id),
        ]);
        setPatient(pRes.data);
        setAppts(aRes.data);

        const [bRes, prRes] = await Promise.all([
          billingService.getByPatient(id).catch(() => ({ data: [] })),
          prescriptionService.getByPatient(id).catch(() => ({ data: [] })),
        ]);
        setBills(bRes.data);
        setPrescs(prRes.data);
      } catch {
        toast.error('Failed to load patient details');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!patient) return <div className="text-center py-20 text-gray-400">Patient not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/patients')}
          className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-1">
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{patient.name}</h1>
        <span className="font-mono text-sm bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
          {patient.patientCode}
        </span>
      </div>

      {/* Patient Info Card */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Patient Information</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            ['Phone', patient.phone],
            ['Email', patient.email || '-'],
            ['Age', patient.age ? `${patient.age} yrs` : '-'],
            ['Gender', patient.gender || '-'],
            ['Blood Group', patient.bloodGroup || '-'],
            ['Registered', patient.registeredAt?.split('T')[0] || '-'],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs font-medium text-gray-500">{label}</p>
              <p className="text-sm font-medium text-gray-900 mt-0.5">{value}</p>
            </div>
          ))}
        </div>
        {patient.address && (
          <div className="mt-4">
            <p className="text-xs font-medium text-gray-500">Address</p>
            <p className="text-sm text-gray-700 mt-0.5">{patient.address}</p>
          </div>
        )}
        {patient.medicalHistory && (
          <div className="mt-4">
            <p className="text-xs font-medium text-gray-500">Medical History</p>
            <p className="text-sm text-gray-700 mt-0.5">{patient.medicalHistory}</p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="card p-0">
        <div className="border-b border-gray-200 px-6 flex gap-6">
          {[
            { key: TAB.APPOINTMENTS, label: `Appointments (${appointments.length})` },
            { key: TAB.BILLING,      label: `Bills (${bills.length})` },
            { key: TAB.PRESCRIPTIONS,label: `Prescriptions (${prescriptions.length})` },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`py-4 text-sm font-medium border-b-2 transition-colors ${
                tab === key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === TAB.APPOINTMENTS && (
            <AppointmentTable appointments={appointments} showActions={false} />
          )}

          {tab === TAB.BILLING && (
            bills.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No bills found</div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {['Bill No', 'Amount', 'Payment Mode', 'Status', 'Date'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bills.map(b => (
                    <tr key={b.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-mono">{b.billNo}</td>
                      <td className="px-4 py-3 text-sm font-medium">₹ {b.totalAmount}</td>
                      <td className="px-4 py-3 text-sm">{b.paymentMode || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${PAYMENT_BADGE[b.paymentStatus] || 'bg-gray-100 text-gray-800'}`}>
                          {b.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{b.billedAt?.split('T')[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {tab === TAB.PRESCRIPTIONS && (
            prescriptions.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No prescriptions found</div>
            ) : (
              <div className="space-y-4">
                {prescriptions.map(p => (
                  <div key={p.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium text-gray-900">{p.diagnosis || 'N/A'}</p>
                        <p className="text-xs text-gray-500">Dr. {p.doctorName} · {p.createdAt?.split('T')[0]}</p>
                      </div>
                      {p.followUpDate && (
                        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                          Follow-up: {p.followUpDate}
                        </span>
                      )}
                    </div>
                    {p.instructions && (
                      <p className="text-sm text-gray-600 mt-2">{p.instructions}</p>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
