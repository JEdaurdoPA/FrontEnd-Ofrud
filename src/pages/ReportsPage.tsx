import { FormEvent, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import type { AdminReportsResponse, ReportStatus } from '../api/types';
import { StatusBadge } from '../components/StatusBadge';
import { formatDateTime } from '../utils/format';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Pagination } from '../components/Pagination';

const statusOptions: Array<{ value: ReportStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'approved', label: 'Aprobados' },
  { value: 'rejected', label: 'Rechazados' },
  { value: 'removed', label: 'Eliminados' },
];

export function ReportsPage() {
  const api = useApi();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [status, setStatus] = useState<ReportStatus | 'all'>('pending');
  const [page, setPage] = useState(1);
  const [rejectContext, setRejectContext] = useState<{ reportId: number; note: string; reason: string }>({ reportId: 0, note: '', reason: '' });
  const [isRejectOpen, setRejectOpen] = useState(false);
  const [confirmApprove, setConfirmApprove] = useState<{ open: boolean; reportId: number; title: string }>({
    open: false,
    reportId: 0,
    title: '',
  });
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; reportId: number; title: string }>({
    open: false,
    reportId: 0,
    title: '',
  });
  const [actionError, setActionError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const limit = 10;

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (status !== 'all') {
      params.set('status', status);
    }
    return params.toString();
  }, [page, status]);

  const reportsQuery = useQuery({
    queryKey: ['admin-reports', queryString],
    queryFn: () => api.get<AdminReportsResponse>(`/admin/reports?${queryString}`),
  });

  const handleApprove = async () => {
    setActionError(null);
    setIsProcessing(true);
    try {
      await api.post('/reports/moderate', { action: 'approve', reportId: confirmApprove.reportId });
      await queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      setConfirmApprove({ open: false, reportId: 0, title: '' });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo aprobar el reporte');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenApprove = (reportId: number, title: string) => {
    setConfirmApprove({ open: true, reportId, title });
  };

  const handleOpenReject = (reportId: number) => {
    setRejectContext({ reportId, note: '', reason: '' });
    setRejectOpen(true);
  };

  const handleReject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    try {
      await api.post('/reports/moderate', {
        action: 'reject',
        reportId: rejectContext.reportId,
        rejectionReasonText: rejectContext.reason || null,
        note: rejectContext.note || null,
      });
      setRejectOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo rechazar el reporte');
    }
  };

  const handleRemove = async () => {
    setActionError(null);
    setIsProcessing(true);
    try {
      await api.del(`/admin/reports/${confirmDelete.reportId}`);
      await queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      setConfirmDelete({ open: false, reportId: 0, title: '' });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo eliminar el reporte');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenDelete = (reportId: number, title: string) => {
    setConfirmDelete({ open: true, reportId, title });
  };

  return (
    <div className="stack stack--lg">
      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">Moderación de reportes</h2>
            <p className="card__subtitle">Aprueba, rechaza o elimina los reportes enviados por la comunidad.</p>
          </div>
          <div className="card__filters">
            <label className="card__label">
              Estado
              <select
                className="card__select"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as ReportStatus | 'all');
                  setPage(1);
                }}
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {actionError && <p className="card__error">{actionError}</p>}

        {reportsQuery.isLoading && <p>Cargando reportes…</p>}
        {reportsQuery.isError && (
          <p className="card__error">Error al cargar los reportes: {(reportsQuery.error as Error).message}</p>
        )}

        {reportsQuery.data && reportsQuery.data.items.length === 0 && <p>No se encontraron reportes con el filtro seleccionado.</p>}

        {reportsQuery.data && reportsQuery.data.items.length > 0 && (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Miniatura</th>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Autor</th>
                  <th>Revisor</th>
                  <th>Actualizado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {reportsQuery.data.items.map((report) => (
                  <tr key={report.reportId}>
                    <td>
                      <div className="table__thumbnail">
                        {report.thumbnailUrl ? (
                          report.thumbnailType === 'image' ? (
                            <img
                              className="table__thumbnail-image"
                              src={report.thumbnailUrl}
                              alt={`Miniatura del reporte ${report.reportId}`}
                              loading="lazy"
                            />
                          ) : (
                            <a
                              className="table__thumbnail-video"
                              href={report.thumbnailUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Abrir video en una nueva pestaña"
                            >
                              🎬 Ver video
                            </a>
                          )
                        ) : (
                          <div className="table__thumbnail-placeholder">Sin media</div>
                        )}
                      </div>
                    </td>
                    <td>{report.reportId}</td>
                    <td>
                      <button
                        className="link-button"
                        onClick={() => navigate(`/reports/${report.reportId}`)}
                      >
                        <strong>{report.title ?? 'Sin título'}</strong>
                      </button>
                      <p className="table__meta">Creado: {formatDateTime(report.createdAt)}</p>
                    </td>
                    <td>{report.categoryName ?? 'Sin categoría'}</td>
                    <td>
                      <StatusBadge status={report.status} />
                    </td>
                    <td>
                      <p>{report.author.name ?? 'Anónimo'}</p>
                      <p className="table__meta">{report.author.email ?? 'sin correo'}</p>
                    </td>
                    <td>{report.reviewer?.name ?? '—'}</td>
                    <td>{formatDateTime(report.updatedAt)}</td>
                    <td>
                      <div className="table__actions">
                        {report.status === 'pending' && (
                          <>
                            <button
                              className="button button--primary"
                              type="button"
                              onClick={() => handleOpenApprove(report.reportId, report.title ?? 'Sin título')}
                            >
                              Aprobar
                            </button>
                            <button
                              className="button button--danger"
                              type="button"
                              onClick={() => handleOpenReject(report.reportId)}
                            >
                              Rechazar
                            </button>
                          </>
                        )}
                        {report.status !== 'removed' && (
                          <button
                            className="button button--ghost"
                            type="button"
                            onClick={() => handleOpenDelete(report.reportId, report.title ?? 'Sin título')}
                          >
                            Eliminar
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

        {reportsQuery.data && (
          <Pagination
            page={reportsQuery.data.meta.page}
            limit={reportsQuery.data.meta.limit}
            total={reportsQuery.data.meta.total}
            onPageChange={setPage}
          />
        )}
      </section>

      <Modal open={isRejectOpen} title="Rechazar reporte" onClose={() => setRejectOpen(false)}>
        <form className="form" onSubmit={handleReject}>
          <label className="form__label">
            Motivo del rechazo
            <textarea
              className="form__textarea"
              value={rejectContext.reason}
              onChange={(event) => setRejectContext((ctx) => ({ ...ctx, reason: event.target.value }))}
              placeholder="Describe brevemente el motivo"
              rows={3}
            />
          </label>
          <label className="form__label">
            Nota interna
            <textarea
              className="form__textarea"
              value={rejectContext.note}
              onChange={(event) => setRejectContext((ctx) => ({ ...ctx, note: event.target.value }))}
              placeholder="Notas visibles solo para administradores"
              rows={2}
            />
          </label>
          <div className="form__actions">
            <button className="button button--ghost" type="button" onClick={() => setRejectOpen(false)}>
              Cancelar
            </button>
            <button className="button button--danger" type="submit">
              Confirmar rechazo
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmApprove.open}
        title="Aprobar reporte"
        message={
          <div>
            <p>¿Estás seguro de que deseas aprobar este reporte?</p>
            <p className="confirm-highlight">"{confirmApprove.title}"</p>
            <p className="confirm-meta">Esta acción publicará el reporte en el feed público.</p>
          </div>
        }
        confirmLabel="Aprobar reporte"
        confirmVariant="success"
        onConfirm={handleApprove}
        onCancel={() => setConfirmApprove({ open: false, reportId: 0, title: '' })}
        isLoading={isProcessing}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Eliminar reporte"
        message={
          <div>
            <p>¿Estás seguro de que deseas eliminar permanentemente este reporte?</p>
            <p className="confirm-highlight">"{confirmDelete.title}"</p>
            <p className="confirm-meta">Esta acción no se puede deshacer.</p>
          </div>
        }
        confirmLabel="Eliminar permanentemente"
        confirmVariant="danger"
        onConfirm={handleRemove}
        onCancel={() => setConfirmDelete({ open: false, reportId: 0, title: '' })}
        isLoading={isProcessing}
      />
    </div>
  );
}
