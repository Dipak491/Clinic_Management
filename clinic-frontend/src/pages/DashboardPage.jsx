import { useState, useEffect } from 'react';
import { dashboardService } from '../services/dashboardService';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import AppointmentTable from '../components/AppointmentTable';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';

export default function DashboardPage() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchStats} />;

  const { totalPatients, totalDoctors, todayAppointments, pendingBills, todayRevenue,
          monthlyRevenue = [], weeklyAppointments = [] } = stats || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Patients"
          value={totalPatients ?? 0}
          icon="🧑‍⚕️"
          borderColor="border-blue-500"
        />
        <StatCard
          title="Today's Appointments"
          value={todayAppointments ?? 0}
          icon="📅"
          borderColor="border-green-500"
        />
        <StatCard
          title="Today's Revenue"
          value={`₹ ${parseFloat(todayRevenue || 0).toFixed(0)}`}
          icon="💰"
          borderColor="border-purple-500"
        />
        <StatCard
          title="Pending Bills"
          value={pendingBills ?? 0}
          icon="⏳"
          borderColor="border-amber-500"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Monthly Revenue (₹)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyRevenue} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly Appointments */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Last 7 Days Appointments</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weeklyAppointments} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Info */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">System Overview</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-blue-50 rounded-lg p-3">
            <p className="text-2xl font-bold text-blue-600">{totalPatients ?? 0}</p>
            <p className="text-xs text-gray-500 mt-1">Total Patients</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <p className="text-2xl font-bold text-green-600">{totalDoctors ?? 0}</p>
            <p className="text-xs text-gray-500 mt-1">Total Doctors</p>
          </div>
          <div className="bg-purple-50 rounded-lg p-3">
            <p className="text-2xl font-bold text-purple-600">{todayAppointments ?? 0}</p>
            <p className="text-xs text-gray-500 mt-1">Today's Appts</p>
          </div>
          <div className="bg-amber-50 rounded-lg p-3">
            <p className="text-2xl font-bold text-amber-600">{pendingBills ?? 0}</p>
            <p className="text-xs text-gray-500 mt-1">Pending Bills</p>
          </div>
        </div>
      </div>
    </div>
  );
}
