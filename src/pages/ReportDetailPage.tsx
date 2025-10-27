import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '../hooks/useApi';
import type { AdminReportDetail } from '../api/types';
import { formatDateTime } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const api = useApi();

  const reportQuery = useQuery({
    queryKey: ['admin-report-detail', id],
    queryFn: () => api.get<AdminReportDetail>(`/admin/reports/${id}`),
    enabled: Boolean(id),
  });

  if (reportQuery.isLoading) {
    return <div className="card">Cargando detalle del reporte…</div>;
  }

  if (reportQuery.isError) {
    return (
      <div className="card card--error">
        <h2>Error al cargar el reporte</h2>
        <p>{(reportQuery.error as Error).message}</p>
        <button className="button button--primary" onClick={() => navigate('/reports')}>
          Volver a reportes
        </button>
      </div>
    );
  }

  const report = reportQuery.data;

  if (!report) {
    return <div className="card">No se encontró el reporte</div>;
  }

  return (
    <div className="stack stack--lg">
      <div className="card">
        <button className="button button--ghost" onClick={() => navigate('/reports')}>
          ← Volver a reportes
        </button>
      </div>

      <section className="card">
        <div className="report-detail__header">
          <div>
            <h1 className="report-detail__title">{report.title || 'Reporte sin título'}</h1>
            <div className="report-detail__meta">
              <StatusBadge status={report.status} />
              {report.category && report.category.name && (
                <span className="badge badge--secondary">{report.category.name}</span>
              )}
              {report.author.isAnonymous && <span className="badge badge--warning">Anónimo</span>}
            </div>
            {report.status !== 'approved' && (
              <p className="report-detail__note">
                Este reporte se encuentra en estado <strong>{mapStatusLabel(report.status)}</strong> y aún no es visible en el
                portal público.
              </p>
            )}
          </div>
          <div className="report-detail__stats">
            <div>
              <p className="stat__label">Calificación</p>
              <p className="stat__value">
                {report.ratingAverage > 0 ? `${report.ratingAverage.toFixed(1)} ⭐` : 'Sin calificar'}
              </p>
              <p className="stat__meta">{report.ratingCount} votos</p>
            </div>
          </div>
        </div>

        <div className="report-detail__info">
          <div className="info-row">
            <span className="info-label">Autor:</span>
            <span className="info-value">
              {report.author.isAnonymous ? 'Usuario anónimo' : report.author.displayName || 'Usuario'}
            </span>
          </div>
          <div className="info-row">
            <span className="info-label">URL del incidente:</span>
            <a href={report.incidentUrl} target="_blank" rel="noopener noreferrer" className="info-link">
              {report.incidentUrl}
            </a>
          </div>
          {report.publisherHost && (
            <div className="info-row">
              <span className="info-label">Host:</span>
              <span className="info-value">{report.publisherHost}</span>
            </div>
          )}
          <div className="info-row">
            <span className="info-label">Fecha de creación:</span>
            <span className="info-value">{formatDateTime(report.createdAt)}</span>
          </div>
          {report.approvedAt && (
            <div className="info-row">
              <span className="info-label">Fecha de aprobación:</span>
              <span className="info-value">{formatDateTime(report.approvedAt)}</span>
            </div>
          )}
          {report.publishedAt && (
            <div className="info-row">
              <span className="info-label">Fecha de publicación:</span>
              <span className="info-value">{formatDateTime(report.publishedAt)}</span>
            </div>
          )}
        </div>

        <div className="report-detail__section">
          <h3>Descripción del fraude</h3>
          <p className="report-detail__description">{report.description}</p>
        </div>

        {(report.reviewNotes || report.rejectionReasonText) && (
          <div className="report-detail__section">
            <h3>Notas de moderación</h3>
            {report.reviewNotes && <p className="report-detail__description">{report.reviewNotes}</p>}
            {report.rejectionReasonText && (
              <p className="report-detail__description report-detail__description--warning">
                Motivo de rechazo: {report.rejectionReasonText}
              </p>
            )}
          </div>
        )}

        {report.media.length > 0 && (
          <div className="report-detail__section">
            <h3>Evidencia multimedia ({report.media.length})</h3>
            <div className="media-grid">
              {report.media
                .sort((a, b) => a.position - b.position)
                .map((media) => (
                  <div key={media.mediaId} className="media-item">
                    {media.mediaType === 'image' ? (
                      <img src={media.fileUrl} alt={`Evidencia ${media.position}`} className="media-item__image" />
                    ) : (
                      <div className="media-item__video">
                        <a href={media.fileUrl} target="_blank" rel="noopener noreferrer">
                          📹 Ver video {media.position}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function mapStatusLabel(status: AdminReportDetail['status']): string {
  const labels: Record<AdminReportDetail['status'], string> = {
    pending: 'Pendiente',
    approved: 'Aprobado',
    rejected: 'Rechazado',
    removed: 'Eliminado',
  };
  return labels[status];
}
