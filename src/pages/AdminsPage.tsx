import { FormEvent, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../hooks/useAuth';
import type { AdminsResponse, AdminUsersResponse, PromoteUserPayload, DemoteUserPayload } from '../api/types';
import { formatDateTime } from '../utils/format';
import { Modal } from '../components/Modal';

export function AdminsPage() {
  const api = useApi();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [promoteContext, setPromoteContext] = useState<{ userId: number; username: string; reason: string }>({
    userId: 0,
    username: '',
    reason: '',
  });
  const [demoteContext, setDemoteContext] = useState<{ userId: number; username: string; reason: string }>({
    userId: 0,
    username: '',
    reason: '',
  });
  const [isPromoteModalOpen, setPromoteModalOpen] = useState(false);
  const [isDemoteModalOpen, setDemoteModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const limit = 10;

  const isSuperAdmin = user?.role === 'superadmin';

  const adminsQuery = useQuery({
    queryKey: ['admins'],
    queryFn: () => api.get<AdminsResponse>('/admin/admins'),
    enabled: isSuperAdmin,
  });

  const usersQueryString = `page=${page}&limit=${limit}${searchTerm ? `&search=${searchTerm}` : ''}`;
  const usersQuery = useQuery({
    queryKey: ['admin-users', usersQueryString],
    queryFn: () => api.get<AdminUsersResponse>(`/admin/users?${usersQueryString}`),
    enabled: isSuperAdmin,
  });

  const handleOpenPromote = (userId: number, username: string) => {
    setPromoteContext({ userId, username, reason: '' });
    setPromoteModalOpen(true);
  };

  const handlePromote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    try {
      const payload: PromoteUserPayload = { reason: promoteContext.reason };
      await api.post(`/admin/users/${promoteContext.userId}/promote`, payload);
      setPromoteModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admins'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo promover el usuario');
    }
  };

  const handleOpenDemote = (userId: number, username: string) => {
    setDemoteContext({ userId, username, reason: '' });
    setDemoteModalOpen(true);
  };

  const handleDemote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    try {
      const payload: DemoteUserPayload = { reason: demoteContext.reason };
      await api.post(`/admin/users/${demoteContext.userId}/demote`, payload);
      setDemoteModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admins'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo degradar el administrador');
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="stack stack--lg">
        <section className="card">
          <div className="card__header">
            <h2 className="card__title">Acceso denegado</h2>
            <p className="card__subtitle">Solo los super administradores pueden acceder a esta página.</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="stack stack--lg">
      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">Administradores</h2>
            <p className="card__subtitle">Gestiona los administradores del sistema.</p>
          </div>
        </div>

        {adminsQuery.data && (
          <div className="card__chips">
            <span>Total: {adminsQuery.data.meta.total}</span>
            <span>Admins: {adminsQuery.data.meta.admins}</span>
            <span>Superadmins: {adminsQuery.data.meta.superadmins}</span>
          </div>
        )}

        {actionError && <p className="card__error">{actionError}</p>}

        {adminsQuery.isLoading && <p>Cargando administradores…</p>}
        {adminsQuery.isError && (
          <p className="card__error">Error al cargar administradores: {(adminsQuery.error as Error).message}</p>
        )}

        {adminsQuery.data && adminsQuery.data.items.length === 0 && (
          <p>No se encontraron administradores.</p>
        )}

        {adminsQuery.data && adminsQuery.data.items.length > 0 && (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Último login</th>
                  <th>Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {adminsQuery.data.items.map((admin) => (
                  <tr key={admin.id}>
                    <td>{admin.id}</td>
                    <td>
                      <strong>{admin.username}</strong>
                      <p className="table__meta">{admin.fullName}</p>
                    </td>
                    <td>{admin.email}</td>
                    <td>
                      <span className={`badge ${admin.role === 'superadmin' ? 'badge--primary' : 'badge--info'}`}>
                        {admin.role}
                      </span>
                    </td>
                    <td>{admin.lastLoginAt ? formatDateTime(admin.lastLoginAt) : 'Nunca'}</td>
                    <td>{formatDateTime(admin.createdAt)}</td>
                    <td>
                      <div className="table__actions">
                        {admin.role === 'admin' && admin.id !== user.id && (
                          <button
                            className="button button--ghost"
                            type="button"
                            onClick={() => handleOpenDemote(admin.id, admin.username)}
                          >
                            Degradar
                          </button>
                        )}
                        {admin.role === 'superadmin' && (
                          <span className="table__meta">No se puede modificar</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">Promover usuarios</h2>
            <p className="card__subtitle">Busca y promueve usuarios regulares a administradores.</p>
          </div>
          <div className="card__filters">
            <label className="card__label">
              Buscar
              <input
                type="search"
                className="card__input"
                placeholder="Email, username..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
              />
            </label>
          </div>
        </div>

        {usersQuery.isLoading && <p>Cargando usuarios…</p>}
        {usersQuery.isError && (
          <p className="card__error">Error al cargar usuarios: {(usersQuery.error as Error).message}</p>
        )}

        {usersQuery.data && usersQuery.data.items.length === 0 && (
          <p>No se encontraron usuarios regulares.</p>
        )}

        {usersQuery.data && usersQuery.data.items.length > 0 && (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usersQuery.data.items
                  .filter((u) => u.role === 'user')
                  .map((u) => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>
                        <strong>{u.username}</strong>
                        <p className="table__meta">
                          {u.first_name} {u.last_name}
                        </p>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className="badge badge--secondary">{u.role}</span>
                      </td>
                      <td>{formatDateTime(u.created_at)}</td>
                      <td>
                        <div className="table__actions">
                          <button
                            className="button button--primary"
                            type="button"
                            onClick={() => handleOpenPromote(u.id, u.username)}
                            disabled={u.is_blocked}
                          >
                            Promover a Admin
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={isPromoteModalOpen}
        title={`Promover usuario: ${promoteContext.username}`}
        onClose={() => setPromoteModalOpen(false)}
      >
        <form className="form" onSubmit={handlePromote}>
          <label className="form__label">
            Razón de la promoción (obligatorio)
            <textarea
              className="form__textarea"
              value={promoteContext.reason}
              onChange={(event) => setPromoteContext((ctx) => ({ ...ctx, reason: event.target.value }))}
              placeholder="Describe la razón de promover este usuario a administrador..."
              rows={4}
              required
            />
          </label>
          <div className="form__actions">
            <button className="button button--ghost" type="button" onClick={() => setPromoteModalOpen(false)}>
              Cancelar
            </button>
            <button className="button button--primary" type="submit" disabled={!promoteContext.reason.trim()}>
              Confirmar promoción
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={isDemoteModalOpen}
        title={`Degradar administrador: ${demoteContext.username}`}
        onClose={() => setDemoteModalOpen(false)}
      >
        <form className="form" onSubmit={handleDemote}>
          <label className="form__label">
            Razón de la degradación (obligatorio)
            <textarea
              className="form__textarea"
              value={demoteContext.reason}
              onChange={(event) => setDemoteContext((ctx) => ({ ...ctx, reason: event.target.value }))}
              placeholder="Describe la razón de degradar este administrador a usuario regular..."
              rows={4}
              required
            />
          </label>
          <div className="form__actions">
            <button className="button button--ghost" type="button" onClick={() => setDemoteModalOpen(false)}>
              Cancelar
            </button>
            <button className="button button--danger" type="submit" disabled={!demoteContext.reason.trim()}>
              Confirmar degradación
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
