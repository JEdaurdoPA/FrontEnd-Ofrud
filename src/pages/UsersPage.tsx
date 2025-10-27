import { FormEvent, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '../hooks/useApi';
import type { AdminUsersResponse } from '../api/types';
import { formatDateTime } from '../utils/format';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';

type UserFilter = 'all' | 'active' | 'blocked';

const filterOptions: Array<{ value: UserFilter; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Activos' },
  { value: 'blocked', label: 'Bloqueados' },
];

export function UsersPage() {
  const api = useApi();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<UserFilter>('all');
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [blockContext, setBlockContext] = useState<{ userId: number; username: string; reason: string }>({
    userId: 0,
    username: '',
    reason: '',
  });
  const [isBlockModalOpen, setBlockModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const limit = 10;

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (filter === 'blocked') {
      params.set('is_blocked', 'true');
    } else if (filter === 'active') {
      params.set('is_blocked', 'false');
    }
    if (searchTerm) {
      params.set('search', searchTerm);
    }
    return params.toString();
  }, [page, filter, searchTerm]);

  const usersQuery = useQuery({
    queryKey: ['admin-users', queryString],
    queryFn: () => api.get<AdminUsersResponse>(`/admin/users?${queryString}`),
  });

  const handleOpenBlock = (userId: number, username: string) => {
    setBlockContext({ userId, username, reason: '' });
    setBlockModalOpen(true);
  };

  const handleBlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    try {
      await api.post(`/admin/users/${blockContext.userId}/block`, {
        reason: blockContext.reason || null,
      });
      setBlockModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo bloquear el usuario');
    }
  };

  const handleUnblock = async (userId: number) => {
    setActionError(null);
    try {
      await api.del(`/admin/users/${userId}/block`);
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo desbloquear el usuario');
    }
  };

  return (
    <div className="stack stack--lg">
      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">Gestión de usuarios</h2>
            <p className="card__subtitle">Administra usuarios y bloquea cuentas sospechosas.</p>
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
            <label className="card__label">
              Estado
              <select
                className="card__select"
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value as UserFilter);
                  setPage(1);
                }}
              >
                {filterOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {usersQuery.data && (
          <div className="card__chips">
            <span>Total: {usersQuery.data.counts.total}</span>
            <span>Activos: {usersQuery.data.counts.active}</span>
            <span>Bloqueados: {usersQuery.data.counts.blocked}</span>
          </div>
        )}

        {actionError && <p className="card__error">{actionError}</p>}

        {usersQuery.isLoading && <p>Cargando usuarios…</p>}
        {usersQuery.isError && (
          <p className="card__error">Error al cargar usuarios: {(usersQuery.error as Error).message}</p>
        )}

        {usersQuery.data && usersQuery.data.items.length === 0 && (
          <p>No se encontraron usuarios con el filtro seleccionado.</p>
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
                  <th>Estado</th>
                  <th>Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usersQuery.data.items.map((user) => (
                  <tr key={user.id} className={user.is_blocked ? 'table__row--blocked' : ''}>
                    <td>{user.id}</td>
                    <td>
                      <strong>{user.username}</strong>
                      <p className="table__meta">
                        {user.first_name} {user.last_name}
                      </p>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge ${user.role === 'admin' ? 'badge--primary' : 'badge--secondary'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      {user.is_blocked ? (
                        <div>
                          <span className="badge badge--danger">Bloqueado</span>
                          {user.blocked_reason && <p className="table__meta">{user.blocked_reason}</p>}
                          {user.blocked_at && <p className="table__meta">Desde: {formatDateTime(user.blocked_at)}</p>}
                        </div>
                      ) : (
                        <span className="badge badge--success">Activo</span>
                      )}
                    </td>
                    <td>{formatDateTime(user.created_at)}</td>
                    <td>
                      <div className="table__actions">
                        {user.is_blocked ? (
                          <button
                            className="button button--primary"
                            type="button"
                            onClick={() => handleUnblock(user.id)}
                          >
                            Desbloquear
                          </button>
                        ) : (
                          <button
                            className="button button--danger"
                            type="button"
                            onClick={() => handleOpenBlock(user.id, user.username)}
                            disabled={user.role === 'admin'}
                          >
                            Bloquear
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {usersQuery.data && (
          <Pagination
            page={usersQuery.data.meta.page}
            limit={usersQuery.data.meta.limit}
            total={usersQuery.data.meta.total}
            onPageChange={setPage}
          />
        )}
      </section>

      <Modal open={isBlockModalOpen} title={`Bloquear usuario: ${blockContext.username}`} onClose={() => setBlockModalOpen(false)}>
        <form className="form" onSubmit={handleBlock}>
          <label className="form__label">
            Motivo del bloqueo
            <textarea
              className="form__textarea"
              value={blockContext.reason}
              onChange={(event) => setBlockContext((ctx) => ({ ...ctx, reason: event.target.value }))}
              placeholder="Describe el motivo del bloqueo (spam, conducta inapropiada, etc.)"
              rows={4}
            />
          </label>
          <div className="form__actions">
            <button className="button button--ghost" type="button" onClick={() => setBlockModalOpen(false)}>
              Cancelar
            </button>
            <button className="button button--danger" type="submit">
              Confirmar bloqueo
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
