import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard',    label: 'Dashboard',    icon: '📊', roles: ['ADMIN','DOCTOR','RECEPTIONIST'] },
  { to: '/patients',     label: 'Patients',     icon: '🧑‍⚕️', roles: ['ADMIN','RECEPTIONIST','DOCTOR'] },
  { to: '/appointments', label: 'Appointments', icon: '📅', roles: ['ADMIN','RECEPTIONIST','DOCTOR'] },
  { to: '/billing',      label: 'Billing',      icon: '💰', roles: ['ADMIN','RECEPTIONIST'] },
  { to: '/prescriptions',label: 'Prescriptions',icon: '💊', roles: ['ADMIN','DOCTOR'] },
  { to: '/doctors',      label: 'Doctors',      icon: '👨‍⚕️', roles: ['ADMIN'] },
  { to: '/register',     label: 'Register User', icon: '➕', roles: ['ADMIN'] },
];

export default function Sidebar() {
  const { user } = useAuth();

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col min-h-screen sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
      <nav className="p-4 flex-1">
        <ul className="space-y-1">
          {visibleItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-400 text-center">ClinicPro v1.0</p>
      </div>
    </aside>
  );
}
