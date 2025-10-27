import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../hooks/useAuth';
import type { AuditLogsResponse, AdminActionType, AdminTargetType } from '../api/types';
import { formatDateTime } from '../utils/format';
import { Pagination } from '../components/Pagination';

const actionTypeLabels: Record<AdminActionType, string> = {
  login: 'Login',
  approve_report: 'Aprobar reporte',
  reject_report: 'Rechazar reporte',
  delete_report: 'Eliminar reporte',
  block_user: 'Bloquear usuario',
  unblock_user: 'Desbloquear usuario',
  promote_user: 'Promover usuario',
  demote_user: 'Degradar usuario',
  create_category: 'Crear categoría',
  update_category: 'Actualizar categoría',
  resolve_flag: 'Resolver flag',
  bulk_action: 'Acción en lote',
};

const targetTypeLabels: Record<AdminTargetType, string> = {
  report: 'Reporte',
  user: 'Usuario',
  category: 'Categoría',
  flag: 'Flag',
  multiple: 'Múltiple',
};

export function AuditLogsPage() {
  const api = useApi();
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [actionTypeFilter, setActionTypeFilter] = useState<AdminActionType | ''>('');
  const [targetTypeFilter, setTargetTypeFilter] = useState<AdminTargetType | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const limit = 20;

  const isSuperAdmin = user?.role === 'superadmin';

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (actionTypeFilter) {
      params.set('actionType', actionTypeFilter);
    }
    if (targetTypeFilter) {
      params.set('targetType', targetTypeFilter);
    }
    if (dateFrom) {
      params.set('dateFrom', dateFrom);
    }
    if (dateTo) {
      params.set('dateTo', dateTo);
    }
    return params.toString();
  }, [page, actionTypeFilter, targetTypeFilter, dateFrom, dateTo]);

  const auditLogsQuery = useQuery({
    queryKey: ['audit-logs', queryString],
    queryFn: () => api.get<AuditLogsResponse>(`/admin/audit-logs?${queryString}`),
    enabled: isSuperAdmin,
  });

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
            <h2 className="card__title">Auditoría de acciones administrativas</h2>
            <p className="card__subtitle">Registro completo de todas las acciones realizadas por administradores.</p>
          </div>
          <div className="card__filters">
            <label className="card__label">
              Tipo de acción
              <select
                className="card__select"
                value={actionTypeFilter}
                onChange={(e) => {
                  setActionTypeFilter(e.target.value as AdminActionType | '');
                  setPage(1);
                }}
              >
                <option value="">Todas</option>
                {Object.entries(actionTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="card__label">
              Tipo de objetivo
              <select
                className="card__select"
                value={targetTypeFilter}
                onChange={(e) => {
                  setTargetTypeFilter(e.target.value as AdminTargetType | '');
                  setPage(1);
                }}
              >
                <option value="">Todos</option>
                {Object.entries(targetTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="card__label">
              Desde
              <input
                type="date"
                className="card__input"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label className="card__label">
              Hasta
              <input
                type="date"
                className="card__input"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />
            </label>
          </div>
        </div>

        {auditLogsQuery.isLoading && <p>Cargando logs de auditoría…</p>}
        {auditLogsQuery.isError && (
          <p className="card__error">Error al cargar logs: {(auditLogsQuery.error as Error).message}</p>
        )}

        {auditLogsQuery.data && auditLogsQuery.data.items.length === 0 && (
          <p>No se encontraron logs con los filtros seleccionados.</p>
        )}

        {auditLogsQuery.data && auditLogsQuery.data.items.length > 0 && (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Administrador</th>
                  <th>Acción</th>
                  <th>Objetivo</th>
                  <th>IP</th>
                  <th>Detalles</th>
                </tr>
              </thead>
              <tbody>
                {auditLogsQuery.data.items.map((log) => (
                  <tr key={log.id}>
                    <td>{log.id}</td>
                    <td>{formatDateTime(log.createdAt)}</td>
                    <td>
                      <strong>{log.admin.fullName}</strong>
                      <p className="table__meta">{log.admin.email}</p>
                      <p className="table__meta">ID: {log.admin.id}</p>
                    </td>
                    <td>
                      <span className="badge badge--info">
                        {actionTypeLabels[log.actionType] || log.actionType}
                      </span>
                    </td>
                    <td>
                      {log.targetType && (
                        <div>
                          <span className="badge badge--secondary">
                            {targetTypeLabels[log.targetType] || log.targetType}
                          </span>
                          {log.targetId && <p className="table__meta">ID: {log.targetId}</p>}
                        </div>
                      )}
                      {!log.targetType && <span className="table__meta">N/A</span>}
                    </td>
                    <td>{log.ipAddress || 'N/A'}</td>
                    <td>
                      {log.details && typeof log.details === 'object' ? (
                        <details>
                          <summary style={{ cursor: 'pointer' }}>Ver detalles</summary>
                          <pre style={{ fontSize: '0.75rem', marginTop: '0.5rem', overflow: 'auto' }}>
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </details>
                      ) : (
                        <span className="table__meta">Sin detalles</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {auditLogsQuery.data && (
          <Pagination
            page={auditLogsQuery.data.meta.page}
            limit={auditLogsQuery.data.meta.limit}
            total={auditLogsQuery.data.meta.total}
            onPageChange={setPage}
          />
        )}
      </section>
    </div>
  );
}
