import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog } from '@headlessui/react';
import toast from 'react-hot-toast';
import { patientService } from '../services/patientService';

export default function PatientForm({ isOpen, onClose, onSuccess, patient }) {
  const isEdit = !!patient;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: patient || {},
  });

  useEffect(() => {
    if (isOpen) reset(patient || {});
  }, [isOpen, patient, reset]);

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        await patientService.update(patient.id, data);
        toast.success('Patient updated successfully');
      } else {
        await patientService.create(data);
        toast.success('Patient registered successfully');
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <Dialog.Title className="text-lg font-semibold text-gray-900">
              {isEdit ? 'Edit Patient' : 'Register New Patient'}
            </Dialog.Title>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input
                  {...register('name', { required: 'Name is required' })}
                  className="input-field"
                  placeholder="Patient full name"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="label">Phone *</label>
                <input
                  {...register('phone', {
                    required: 'Phone is required',
                    pattern: { value: /^[6-9]\d{9}$/, message: 'Invalid 10-digit mobile number' }
                  })}
                  className="input-field"
                  placeholder="10-digit mobile number"
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="label">Email</label>
                <input
                  {...register('email')}
                  type="email"
                  className="input-field"
                  placeholder="patient@email.com"
                />
              </div>

              <div>
                <label className="label">Age</label>
                <input
                  {...register('age', { min: { value: 0, message: 'Invalid age' } })}
                  type="number"
                  className="input-field"
                  placeholder="Age in years"
                />
              </div>

              <div>
                <label className="label">Gender</label>
                <select {...register('gender')} className="input-field">
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="label">Blood Group</label>
                <select {...register('bloodGroup')} className="input-field">
                  <option value="">Select blood group</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label">Address</label>
              <textarea
                {...register('address')}
                className="input-field resize-none"
                rows={2}
                placeholder="Patient address"
              />
            </div>

            <div>
              <label className="label">Medical History</label>
              <textarea
                {...register('medicalHistory')}
                className="input-field resize-none"
                rows={3}
                placeholder="Known allergies, chronic conditions, past surgeries..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="btn-primary">
                {isSubmitting ? 'Saving...' : isEdit ? 'Update Patient' : 'Register Patient'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
