import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog } from '@headlessui/react';
import toast from 'react-hot-toast';
import { doctorService } from '../services/doctorService';
import { authService } from '../services/authService';
import LoadingSpinner from '../components/LoadingSpinner';

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editDoctor, setEditDoctor] = useState(null);
  const [selectedDays, setSelectedDays] = useState([]);

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm();

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const [dRes, uRes] = await Promise.all([
        doctorService.getAll(),
        authService.getAllUsers().catch(() => ({ data: [] })),
      ]);
      setDoctors(dRes.data);
      setUsers(uRes.data.filter(u => u.role === 'DOCTOR'));
    } catch {
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const openAdd = () => {
    setEditDoctor(null);
    setSelectedDays([]);
    reset();
    setModalOpen(true);
  };

  const openEdit = (doc) => {
    setEditDoctor(doc);
    const days = doc.availableDays ? doc.availableDays.split(',') : [];
    setSelectedDays(days);
    reset({
      userId: doc.userId,
      specialization: doc.specialization,
      qualification: doc.qualification,
      experienceYears: doc.experienceYears,
      consultationFee: doc.consultationFee,
      startTime: doc.startTime,
      endTime: doc.endTime,
    });
    setModalOpen(true);
  };

  const toggleDay = (day) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, availableDays: selectedDays.join(',') };
      if (editDoctor) {
        await doctorService.update(editDoctor.id, payload);
        toast.success('Doctor updated');
      } else {
        await doctorService.create(payload);
        toast.success('Doctor added');
      }
      setModalOpen(false);
      fetchDoctors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove doctor "${name}"?`)) return;
    try {
      await doctorService.delete(id);
      toast.success('Doctor removed');
      fetchDoctors();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
          <p className="text-gray-500 text-sm">Manage doctor profiles</p>
        </div>
        <button onClick={openAdd} className="btn-primary">+ Add Doctor</button>
      </div>

      <div className="card p-0">
        {loading ? <LoadingSpinner /> : doctors.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-2">👨‍⚕️</p>
            <p>No doctors added yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Name', 'Specialization', 'Qualification', 'Experience', 'Fee', 'Available Days', 'Timing', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {doctors.map(d => (
                  <tr key={d.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">{d.userName}</p>
                      <p className="text-xs text-gray-400">{d.userEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{d.specialization}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{d.qualification || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{d.experienceYears ? `${d.experienceYears} yrs` : '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{d.consultationFee ? `₹${d.consultationFee}` : '-'}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{d.availableDays?.replace(/,/g, ', ') || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {d.startTime && d.endTime ? `${d.startTime} - ${d.endTime}` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(d)} className="text-xs bg-gray-50 text-gray-700 px-2 py-1 rounded hover:bg-gray-100">Edit</button>
                        <button onClick={() => handleDelete(d.id, d.userName)} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Doctor Modal */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="bg-white rounded-xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between">
              <Dialog.Title className="text-lg font-semibold">
                {editDoctor ? 'Edit Doctor' : 'Add Doctor'}
              </Dialog.Title>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 text-2xl">&times;</button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              {!editDoctor && (
                <div>
                  <label className="label">User Account *</label>
                  <select {...register('userId', { required: true })} className="input-field">
                    <option value="">Select user with DOCTOR role</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-400 mt-1">Create a user with DOCTOR role first via Admin → Register</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Specialization *</label>
                  <input {...register('specialization', { required: true })} className="input-field" placeholder="e.g. Cardiologist" />
                </div>
                <div>
                  <label className="label">Qualification</label>
                  <input {...register('qualification')} className="input-field" placeholder="e.g. MBBS, MD" />
                </div>
                <div>
                  <label className="label">Experience (years)</label>
                  <input {...register('experienceYears')} type="number" min="0" className="input-field" />
                </div>
                <div>
                  <label className="label">Consultation Fee (₹)</label>
                  <input {...register('consultationFee')} type="number" step="0.01" min="0" className="input-field" />
                </div>
                <div>
                  <label className="label">Start Time</label>
                  <input {...register('startTime')} type="time" className="input-field" />
                </div>
                <div>
                  <label className="label">End Time</label>
                  <input {...register('endTime')} type="time" className="input-field" />
                </div>
              </div>

              <div>
                <label className="label">Available Days</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {DAYS.map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        selectedDays.includes(day)
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {day.slice(0,3)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? 'Saving...' : editDoctor ? 'Update Doctor' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
}
