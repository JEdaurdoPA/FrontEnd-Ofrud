import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  ChartBarIcon,
  ClipboardDocumentListIcon,
  FlagIcon,
  Squares2X2Icon,
  UsersIcon,
  ShieldCheckIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const navItems = [
  { to: '/dashboard', label: 'Resumen', icon: ChartBarIcon },
  { to: '/reports', label: 'Reportes', icon: ClipboardDocumentListIcon },
  { to: '/report-flags', label: 'Alertas', icon: FlagIcon },
  { to: '/categories', label: 'Categorías', icon: Squares2X2Icon },
  { to: '/users', label: 'Usuarios', icon: UsersIcon },
];

const superAdminNavItems = [
  { to: '/admins', label: 'Administradores', icon: ShieldCheckIcon },
  { to: '/audit-logs', label: 'Auditoría', icon: DocumentTextIcon },
];

export function Sidebar() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'superadmin';

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo">oFraud</span>
        <p className="sidebar__subtitle">Panel administrativo</p>
      </div>
      <nav className="sidebar__nav">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <Icon className="sidebar__icon" />
            <span>{label}</span>
          </NavLink>
        ))}
        {isSuperAdmin && (
          <>
            <div className="sidebar__divider" style={{ margin: '1rem 0', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }} />
            {superAdminNavItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                }
              >
                <Icon className="sidebar__icon" />
                <span>{label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>
    </aside>
  );
}
