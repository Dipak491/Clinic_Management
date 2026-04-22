import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Dialog } from '@headlessui/react';
import toast from 'react-hot-toast';
import { billingService } from '../services/billingService';

export default function BillingForm({ isOpen, onClose, onSuccess, appointments = [] }) {
  const [selectedAppt, setSelectedAppt] = useState(null);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      consultationFee: 0, medicineFee: 0, otherCharges: 0, discount: 0,
    }
  });

  const consultationFee = parseFloat(watch('consultationFee') || 0);
  const medicineFee     = parseFloat(watch('medicineFee') || 0);
  const otherCharges    = parseFloat(watch('otherCharges') || 0);
  const discount        = parseFloat(watch('discount') || 0);
  const total = consultationFee + medicineFee + otherCharges - discount;

  useEffect(() => {
    if (!isOpen) { reset(); setSelectedAppt(null); }
  }, [isOpen, reset]);

  const handleApptChange = (e) => {
    const id = parseInt(e.target.value);
    const appt = appointments.find(a => a.id === id);
    setSelectedAppt(appt || null);
    if (appt?.consultationFee) {
      setValue('consultationFee', appt.consultationFee);
    }
  };

  const onSubmit = async (data) => {
    if (!data.appointmentId) { toast.error('Select an appointment'); return; }
    try {
      await billingService.generateBill({
        ...data,
        appointmentId: parseInt(data.appointmentId),
        consultationFee: parseFloat(data.consultationFee || 0),
        medicineFee:     parseFloat(data.medicineFee || 0),
        otherCharges:    parseFloat(data.otherCharges || 0),
        discount:        parseFloat(data.discount || 0),
      });
      toast.success('Bill generated successfully');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate bill');
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <Dialog.Title className="text-lg font-semibold">Generate Bill</Dialog.Title>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
            <div>
              <label className="label">Select Appointment *</label>
              <select
                {...register('appointmentId', { required: true })}
                onChange={handleApptChange}
                className="input-field"
              >
                <option value="">-- Choose appointment --</option>
                {appointments.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.appointmentNo} — {a.patientName} ({a.appointmentDate})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Consultation Fee (₹)</label>
                <input {...register('consultationFee')} type="number" step="0.01" min="0" className="input-field" />
              </div>
              <div>
                <label className="label">Medicine Fee (₹)</label>
                <input {...register('medicineFee')} type="number" step="0.01" min="0" className="input-field" />
              </div>
              <div>
                <label className="label">Other Charges (₹)</label>
                <input {...register('otherCharges')} type="number" step="0.01" min="0" className="input-field" />
              </div>
              <div>
                <label className="label">Discount (₹)</label>
                <input {...register('discount')} type="number" step="0.01" min="0" className="input-field" />
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 flex justify-between items-center">
              <span className="font-semibold text-gray-700">Total Amount</span>
              <span className="text-2xl font-bold text-blue-600">₹ {total.toFixed(2)}</span>
            </div>

            <div>
              <label className="label">Payment Mode</label>
              <select {...register('paymentMode')} className="input-field">
                <option value="">-- Select payment mode --</option>
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
              </select>
            </div>

            <div>
              <label className="label">Payment Status</label>
              <select {...register('paymentStatus')} className="input-field">
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="btn-primary">
                {isSubmitting ? 'Generating...' : 'Generate Bill'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
