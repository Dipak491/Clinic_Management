import { useState, useEffect, useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Dialog } from '@headlessui/react';
import toast from 'react-hot-toast';
import { prescriptionService } from '../services/prescriptionService';
import { appointmentService } from '../services/appointmentService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PrescriptionPage() {
  const { user } = useAuth();
  const [appointments, setAppts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [myPrescriptions, setMyPrescs] = useState([]);

  const { register, handleSubmit, control, reset, formState: { isSubmitting } } = useForm({
    defaultValues: { medicines: [{ name: '', dose: '', frequency: '', duration: '' }] }
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'medicines' });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await appointmentService.getAll({ status: 'COMPLETED' });
      setAppts(data);
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        appointmentId: parseInt(data.appointmentId),
        diagnosis:     data.diagnosis,
        instructions:  data.instructions,
        followUpDate:  data.followUpDate || null,
        medicines:     JSON.stringify(data.medicines.filter(m => m.name)),
      };
      await prescriptionService.create(payload);
      toast.success('Prescription saved');
      setModalOpen(false);
      reset({ medicines: [{ name: '', dose: '', frequency: '', duration: '' }] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save prescription');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prescriptions</h1>
          <p className="text-gray-500 text-sm">Write and manage prescriptions</p>
        </div>
        <button onClick={() => { reset(); setModalOpen(true); }} className="btn-primary">
          + Write Prescription
        </button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="card">
          <p className="text-gray-500 text-sm">
            💊 Use the <strong>"+ Write Prescription"</strong> button to create a prescription for a completed appointment.
            View patient prescriptions via <strong>Patients → Patient Detail → Prescriptions tab</strong>.
          </p>
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 text-sm font-medium">Available for: {appointments.length} completed appointments</p>
          </div>
        </div>
      )}

      {/* Write Prescription Modal */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between">
              <Dialog.Title className="text-lg font-semibold">Write Prescription</Dialog.Title>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 text-2xl">&times;</button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div>
                <label className="label">Appointment *</label>
                <select {...register('appointmentId', { required: true })} className="input-field">
                  <option value="">Select completed appointment</option>
                  {appointments.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.appointmentNo} — {a.patientName} ({a.appointmentDate})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Diagnosis</label>
                <textarea {...register('diagnosis')} className="input-field resize-none" rows={2}
                  placeholder="Primary diagnosis..." />
              </div>

              {/* Medicines */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label mb-0">Medicines</label>
                  <button type="button" onClick={() => append({ name: '', dose: '', frequency: '', duration: '' })}
                    className="text-xs btn-secondary py-1">+ Add Medicine</button>
                </div>
                <div className="space-y-2">
                  {fields.map((field, idx) => (
                    <div key={field.id} className="grid grid-cols-5 gap-2 items-center">
                      <input {...register(`medicines.${idx}.name`)} className="input-field col-span-2" placeholder="Medicine name" />
                      <input {...register(`medicines.${idx}.dose`)} className="input-field" placeholder="Dose" />
                      <input {...register(`medicines.${idx}.frequency`)} className="input-field" placeholder="Frequency" />
                      <div className="flex gap-1">
                        <input {...register(`medicines.${idx}.duration`)} className="input-field flex-1" placeholder="Duration" />
                        {fields.length > 1 && (
                          <button type="button" onClick={() => remove(idx)}
                            className="text-red-500 hover:text-red-700 text-lg leading-none">×</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Instructions</label>
                <textarea {...register('instructions')} className="input-field resize-none" rows={2}
                  placeholder="Special instructions, diet advice..." />
              </div>

              <div>
                <label className="label">Follow-up Date</label>
                <input {...register('followUpDate')} type="date" className="input-field w-48" />
              </div>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? 'Saving...' : 'Save Prescription'}
                </button>
              </div>
            </form>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
}
