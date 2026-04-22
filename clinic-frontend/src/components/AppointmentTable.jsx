const STATUS_BADGE = {
  BOOKED:    'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  NO_SHOW:   'bg-gray-100 text-gray-800',
};

export default function AppointmentTable({ appointments = [], onStatusChange, onCancel, showActions = true }) {
  if (appointments.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-4xl mb-2">📅</p>
        <p>No appointments found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {['Appt No', 'Patient', 'Doctor', 'Date', 'Slot', 'Status', showActions ? 'Actions' : null]
              .filter(Boolean)
              .map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {h}
                </th>
              ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {appointments.map((appt) => (
            <tr key={appt.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 text-sm font-mono text-gray-700">{appt.appointmentNo}</td>
              <td className="px-4 py-3">
                <div className="text-sm font-medium text-gray-900">{appt.patientName}</div>
                <div className="text-xs text-gray-500">{appt.patientCode}</div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">{appt.doctorName}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{appt.appointmentDate}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{appt.timeSlot}</td>
              <td className="px-4 py-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[appt.status] || 'bg-gray-100 text-gray-800'}`}>
                  {appt.status}
                </span>
              </td>
              {showActions && (
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {appt.status === 'BOOKED' && (
                      <>
                        <button
                          onClick={() => onStatusChange?.(appt.id, 'COMPLETED')}
                          className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded hover:bg-green-100 transition-colors"
                        >
                          Done
                        </button>
                        <button
                          onClick={() => onStatusChange?.(appt.id, 'NO_SHOW')}
                          className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                        >
                          No Show
                        </button>
                        <button
                          onClick={() => onCancel?.(appt.id)}
                          className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100 transition-colors"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
