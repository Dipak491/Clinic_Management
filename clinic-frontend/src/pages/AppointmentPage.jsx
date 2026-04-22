import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog } from '@headlessui/react';
import toast from 'react-hot-toast';
import { appointmentService } from '../services/appointmentService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import AppointmentTable from '../components/AppointmentTable';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AppointmentPage() {
  const [appointments, setAppts] = useState([]);
  const [patients, setPatients]  = useState([]);
  const [doctors, setDoctors]    = useState([]);
  const [slots, setSlots]        = useState([]);
  const [loading, setLoading]    = useState(true);
  const [bookOpen, setBookOpen]  = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Filters
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const { register, handleSubmit, watch, reset, setValue, formState: { errors, isSubmitting } } = useForm();
  const selectedDoctor = watch('doctorId');
  const selectedDate   = watch('appointmentDate');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterDate) params.date = filterDate;
      if (filterStatus) params.status = filterStatus;
      const { data } = await appointmentService.getAll(params);
      setAppts(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [filterDate, filterStatus]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [p, d] = await Promise.all([patientService.getAll(), doctorService.getAll()]);
        setPatients(Array.isArray(p.data) ? p.data : p.data.content || []);
        setDoctors(d.data);
      } catch { /* ignore */ }
    };
    loadMeta();
  }, []);

  // Fetch slots when doctor + date are selected
  useEffect(() => {
    if (!selectedDoctor || !selectedDate) { setSlots([]); return; }
    setSlotsLoading(true);
    appointmentService.getSlots(selectedDoctor, selectedDate)
      .then(res => setSlots(res.data))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [selectedDoctor, selectedDate]);

  const handleBook = async (data) => {
    try {
      await appointmentService.book({
        ...data,
        patientId: parseInt(data.patientId),
        doctorId:  parseInt(data.doctorId),
      });
      toast.success('Appointment booked successfully');
      setBookOpen(false);
      reset();
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await appointmentService.updateStatus(id, status);
      toast.success(`Status updated to ${status}`);
      fetchAppointments();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await appointmentService.cancel(id);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch {
      toast.error('Failed to cancel');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-500 text-sm">Manage clinic appointments</p>
        </div>
        <button onClick={() => { reset(); setBookOpen(true); }} className="btn-primary">
          + Book Appointment
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="label">Filter by Date</label>
            <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
              className="input-field w-40" />
          </div>
          <div>
            <label className="label">Filter by Status</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input-field w-40">
              <option value="">All</option>
              <option value="BOOKED">Booked</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="NO_SHOW">No Show</option>
            </select>
          </div>
          <button onClick={() => { setFilterDate(''); setFilterStatus(''); }} className="btn-secondary">
            Clear
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0">
        {loading ? <LoadingSpinner /> : (
          <AppointmentTable
            appointments={appointments}
            onStatusChange={handleStatusChange}
            onCancel={handleCancel}
          />
        )}
      </div>

      {/* Book Appointment Modal */}
      <Dialog open={bookOpen} onClose={() => setBookOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between">
              <Dialog.Title className="text-lg font-semibold">Book Appointment</Dialog.Title>
              <button onClick={() => setBookOpen(false)} className="text-gray-400 text-2xl">&times;</button>
            </div>

            <form onSubmit={handleSubmit(handleBook)} className="p-6 space-y-4">
              <div>
                <label className="label">Patient *</label>
                <select {...register('patientId', { required: true })} className="input-field">
                  <option value="">Select patient</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.patientCode})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Doctor *</label>
                <select {...register('doctorId', { required: true })} className="input-field">
                  <option value="">Select doctor</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>{d.userName} — {d.specialization}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Date *</label>
                <input {...register('appointmentDate', { required: true })} type="date"
                  min={new Date().toISOString().split('T')[0]} className="input-field" />
              </div>

              <div>
                <label className="label">Time Slot *</label>
                {slotsLoading ? (
                  <p className="text-sm text-gray-400 py-2">Loading slots...</p>
                ) : slots.length === 0 ? (
                  <p className="text-sm text-amber-600 py-2">
                    {selectedDoctor && selectedDate ? 'No slots available for selected date' : 'Select doctor and date to see slots'}
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {slots.map(slot => (
                      <label key={slot} className="flex items-center gap-2 cursor-pointer">
                        <input {...register('timeSlot', { required: true })} type="radio" value={slot} className="sr-only peer" />
                        <span className="w-full text-center text-xs border border-gray-200 rounded-lg py-1.5 peer-checked:bg-blue-600 peer-checked:text-white peer-checked:border-blue-600 hover:border-blue-400 transition-colors">
                          {slot}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="label">Symptoms</label>
                <textarea {...register('symptoms')} className="input-field resize-none" rows={2} placeholder="Chief complaints..." />
              </div>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setBookOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? 'Booking...' : 'Book Appointment'}
                </button>
              </div>
            </form>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
}
