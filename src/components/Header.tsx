import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export function HeaderBar() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getRoleBadgeClass = () => {
    if (user?.role === 'superadmin') return 'badge--primary';
    if (user?.role === 'admin') return 'badge--info';
    return 'badge--secondary';
  };

  const getRoleLabel = () => {
    if (user?.role === 'superadmin') return 'Super Admin';
    if (user?.role === 'admin') return 'Admin';
    return 'Usuario';
  };

  return (
    <header className="header">
      <div>
        <h1 className="header__title">Panel de monitoreo</h1>
        <p className="header__subtitle">Gestiona los reportes y métricas de la comunidad</p>
      </div>
      <div className="header__actions">
        <div className="header__user">
          <span className="header__avatar">{user?.name?.charAt(0) ?? 'A'}</span>
          <div>
            <p className="header__user-name">
              {user?.name ?? 'Administrador'}
              <span className={`badge ${getRoleBadgeClass()}`} style={{ marginLeft: '0.5rem', fontSize: '0.75rem' }}>
                {getRoleLabel()}
              </span>
            </p>
            <p className="header__user-role">{user?.email ?? 'sin correo'}</p>
          </div>
        </div>
        <button
          className="button button--ghost"
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? 'Cerrando...' : 'Cerrar sesión'}
        </button>
      </div>
    </header>
  );
}
