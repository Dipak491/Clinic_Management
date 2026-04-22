import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { patientService } from '../services/patientService';
import PatientForm from '../components/PatientForm';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editPatient, setEditPatient] = useState(null);
  const navigate = useNavigate();

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = search
        ? await patientService.search(search)
        : await patientService.getAll();
      setPatients(Array.isArray(data) ? data : data.content || []);
    } catch (err) {
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete patient "${name}"?`)) return;
    try {
      await patientService.delete(id);
      toast.success('Patient deleted');
      fetchPatients();
    } catch {
      toast.error('Failed to delete patient');
    }
  };

  const openAdd  = () => { setEditPatient(null); setModalOpen(true); };
  const openEdit = (p) => { setEditPatient(p); setModalOpen(true); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-500 text-sm">Manage patient records</p>
        </div>
        <button onClick={openAdd} className="btn-primary">+ Register Patient</button>
      </div>

      {/* Search */}
      <div className="card">
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field max-w-md"
        />
      </div>

      {/* Table */}
      <div className="card p-0">
        {loading ? (
          <LoadingSpinner />
        ) : patients.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-2">🧑‍⚕️</p>
            <p>No patients found</p>
            <button onClick={openAdd} className="btn-primary mt-4 text-sm">Register First Patient</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Code', 'Name', 'Phone', 'Age', 'Gender', 'Blood', 'Registered', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {patients.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-mono text-blue-600 font-medium">{p.patientCode}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => navigate(`/patients/${p.id}`)}
                        className="text-sm font-medium text-gray-900 hover:text-blue-600 text-left"
                      >
                        {p.name}
                      </button>
                      {p.email && <div className="text-xs text-gray-400">{p.email}</div>}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{p.phone}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{p.age || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{p.gender || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{p.bloodGroup || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {p.registeredAt ? p.registeredAt.split('T')[0] : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => navigate(`/patients/${p.id}`)}
                          className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded hover:bg-blue-100">
                          View
                        </button>
                        <button onClick={() => openEdit(p)}
                          className="text-xs bg-gray-50 text-gray-700 px-2 py-1 rounded hover:bg-gray-100">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(p.id, p.name)}
                          className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PatientForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchPatients}
        patient={editPatient}
      />
    </div>
  );
}
