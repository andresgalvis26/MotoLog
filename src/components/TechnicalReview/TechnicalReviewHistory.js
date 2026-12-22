import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react';
import { fetchTechnicalReviewRecords, deleteTechnicalReviewRecord } from '../../services/technicalReview';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { CardGridSkeleton, PageHeaderSkeleton } from '../ui/Skeleton';
import {
  ArchiveFilterButton,
  AttachmentPreview,
  EmptyState,
  ErrorState,
  FilterChips,
  PageHeader,
} from '../ui/Primitives';
import { getExpiryMeta } from '../../utils/expiry';
import { formatDate } from '../../utils/format';

const STATUS_CHIP = {
  expired: 'chip--red',
  urgent: 'chip--amber',
  warning: 'chip--amber',
  healthy: 'chip--purple',
  unknown: 'chip--neutral',
};

const STATUS_BAR = {
  expired: 'progress-fill--red',
  urgent: 'progress-fill--amber',
  warning: 'progress-fill--amber',
  healthy: 'progress-fill--purple',
  unknown: 'progress-fill--blue',
};

const FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'healthy', label: 'Vigentes' },
  { value: 'warning', label: '30 días' },
  { value: 'urgent', label: '7 días' },
  { value: 'expired', label: 'Vencidas' },
];

const TechnicalReviewHistory = () => {
  const [reviewRecords, setReviewRecords] = useState([]);
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showArchived, setShowArchived] = useState(false);
  const [preview, setPreview] = useState({ open: false, url: '', name: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [records, motos] = await Promise.all([
        fetchTechnicalReviewRecords(),
        fetchMotorcycles({ includeArchived: true }),
      ]);
      setReviewRecords(records);
      setMotorcycles(motos);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getMotorcycleLabel = (plate) => {
    const moto = motorcycles.find((m) => m.plate === plate);
    return moto ? `${moto.brand} ${moto.model} (${moto.plate})` : plate;
  };

  const viewAttachment = (fileUrl, fileName) => {
    if (!fileUrl) return;
    setPreview({ open: true, url: fileUrl, name: fileName || 'Soporte técnico-mecánico' });
  };

  const closePreview = useCallback(() => {
    setPreview({ open: false, url: '', name: '' });
  }, []);

  const handleDelete = (id) => {
    Swal.fire({
      title: '¿Eliminar revisión T-M?',
      text: 'No podrás revertir esta acción.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#c8342e',
      cancelButtonColor: '#6a756e',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteTechnicalReviewRecord(id);
          setReviewRecords((prev) => prev.filter((r) => r.id !== id));
          Swal.fire('Eliminado', 'Registro de revisión eliminado.', 'success');
        } catch (err) {
          Swal.fire('Error', err.message, 'error');
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="page">
        <PageHeaderSkeleton />
        <CardGridSkeleton cards={6} detailRows={4} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <PageHeader
          icon={ClipboardCheck}
          tone="purple"
          title="Revisión técnico-mecánica"
          description="Supervisa las revisiones pasadas y próximas de cada moto."
        />
        <ErrorState title="No se pudieron cargar los registros T-M" message={error} onRetry={loadData} />
      </div>
    );
  }

  const archivedPlates = new Set(
    motorcycles.filter((moto) => moto.isArchived).map((moto) => moto.plate)
  );
  const archivedRecordsCount = reviewRecords.filter((record) => archivedPlates.has(record.motorcyclePlate)).length;
  const visibleRecords = showArchived
    ? reviewRecords
    : reviewRecords.filter((record) => !archivedPlates.has(record.motorcyclePlate));

  const filteredRecords = visibleRecords.filter((record) => {
    if (statusFilter === 'all') return true;
    const meta = getExpiryMeta({ startDate: record.reviewDate, endDate: record.nextReviewDate });
    return meta.status === statusFilter;
  });

  return (
    <div className="page">
      <PageHeader
        icon={ClipboardCheck}
        tone="purple"
        title="Revisión técnico-mecánica"
        description="Cada revisión con su fecha, próxima inspección y soporte adjunto, ordenada para revisar de un vistazo."
        countLabel={`${filteredRecords.length} registro${filteredRecords.length === 1 ? '' : 's'}`}
        action={(
          <Link to="/technical-review/new" className="btn btn-primary btn--purple">
            <Plus className="h-4 w-4" />
            Agregar revisión
          </Link>
        )}
      />

      {reviewRecords.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Aún no hay revisiones técnico-mecánicas"
          description="Guarda la fecha de la revisión y la próxima inspección para vigilar su estado al instante."
          action={(
            <Link to="/technical-review/new" className="btn btn-primary btn--purple">
              <Plus className="h-4 w-4" />
              Agregar primera revisión
            </Link>
          )}
        />
      ) : (
        <>
          <div className="filter-row">
            <FilterChips options={FILTERS} value={statusFilter} onChange={setStatusFilter} tone="purple" />
            <ArchiveFilterButton
              count={archivedRecordsCount}
              showArchived={showArchived}
              onToggle={() => setShowArchived((value) => !value)}
            />
          </div>

          {filteredRecords.length === 0 ? (
            visibleRecords.length === 0 && archivedRecordsCount > 0 ? (
              <EmptyState
                icon={Archive}
                tone="purple"
                title="No hay revisiones T-M de motos activas"
                description="Los registros de motocicletas archivadas están ocultos para no mezclarlos con la flota activa."
                action={(
                  <button type="button" onClick={() => setShowArchived(true)} className="btn btn-secondary">
                    <Archive className="h-4 w-4" />
                    Mostrar archivadas ({archivedRecordsCount})
                  </button>
                )}
              />
            ) : (
              <EmptyState
                icon={ClipboardCheck}
                title="No hay registros con este filtro"
                description="Prueba con otro estado para ver tus revisiones."
              />
            )
          ) : (
            <div className="record-grid">
              {filteredRecords.map((record) => {
                const meta = getExpiryMeta({ startDate: record.reviewDate, endDate: record.nextReviewDate });
                const active = meta.daysRemaining >= 0;
                const hasAttachment = record.fileName && record.fileUrl;
                return (
                  <article key={record.id} className="record-card">
                    <div className="record-main">
                      <div className="record-head">
                        <span className={`record-icon ${active ? 'record-icon--purple' : 'record-icon--red'}`}>
                          <ClipboardCheck className="h-5 w-5" strokeWidth={1.9} />
                        </span>
                        <div className="record-head-copy">
                          <h2 className="record-title">{getMotorcycleLabel(record.motorcyclePlate)}</h2>
                          <p className="record-subtitle">Revisión técnico-mecánica</p>
                          <div className="record-chips">
                            <span className={`chip ${STATUS_CHIP[meta.status] || 'chip--neutral'}`}>
                              {active ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                              {meta.label}
                            </span>
                            {archivedPlates.has(record.motorcyclePlate) ? (
                              <span className="chip chip--neutral">
                                <Archive className="h-3.5 w-3.5" />
                                Archivada
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="meta-list">
                        <div className="meta-row">
                          <span className="meta-label"><Calendar className="h-4 w-4" />Revisión</span>
                          <span className="meta-value">{formatDate(record.reviewDate)}</span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label"><Calendar className="h-4 w-4" />Próxima</span>
                          <span className="meta-value">{formatDate(record.nextReviewDate)}</span>
                        </div>
                        <div className="progress-line pt-1">
                          <div className="progress-track">
                            <div
                              className={`progress-fill ${STATUS_BAR[meta.status] || STATUS_BAR.unknown}`}
                              style={{ width: `${meta.progress}%` }}
                            />
                          </div>
                          <div className="progress-caption">
                            <span>Tiempo restante hasta la próxima revisión</span>
                            <span>{meta.progress}%</span>
                          </div>
                        </div>
                        {hasAttachment ? (
                          <button
                            type="button"
                            onClick={() => viewAttachment(record.fileUrl, record.fileName)}
                            className="attachment-link attachment-link--purple mt-1"
                          >
                            <Paperclip className="h-4 w-4" />
                            <span>{record.fileName}</span>
                            <Eye className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="record-actions">
                      <Link to={`/technical-review/edit/${record.id}`} className="record-action record-action--edit">
                        <Pencil className="h-4 w-4" />
                        Editar
                      </Link>
                      <button type="button" onClick={() => handleDelete(record.id)} className="record-action record-action--delete">
                        <Trash2 className="h-4 w-4" />
                        Eliminar
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <AttachmentPreview preview={preview} onClose={closePreview} />
    </div>
  );
};

export default TechnicalReviewHistory;
