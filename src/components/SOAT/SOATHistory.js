import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Calendar,
  CheckCircle2,
  Eye,
  Paperclip,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { fetchSoatRecords, deleteSoatRecord } from '../../services/soat';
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
  healthy: 'chip--green',
  unknown: 'chip--neutral',
};

const STATUS_BAR = {
  expired: 'progress-fill--red',
  urgent: 'progress-fill--amber',
  warning: 'progress-fill--amber',
  healthy: 'progress-fill--green',
  unknown: 'progress-fill--blue',
};

const FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'healthy', label: 'Vigentes' },
  { value: 'warning', label: '30 días' },
  { value: 'urgent', label: '7 días' },
  { value: 'expired', label: 'Vencidos' },
];

const SOATHistory = () => {
  const [soatRecords, setSoatRecords] = useState([]);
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
        fetchSoatRecords(),
        fetchMotorcycles({ includeArchived: true }),
      ]);
      setSoatRecords(records);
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
    setPreview({ open: true, url: fileUrl, name: fileName || 'Soporte SOAT' });
  };

  const closePreview = useCallback(() => {
    setPreview({ open: false, url: '', name: '' });
  }, []);

  const handleDelete = (id) => {
    Swal.fire({
      title: '¿Eliminar registro SOAT?',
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
          await deleteSoatRecord(id);
          setSoatRecords((prev) => prev.filter((r) => r.id !== id));
          Swal.fire('Eliminado', 'Registro SOAT eliminado.', 'success');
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
          icon={ShieldCheck}
          tone="green"
          title="Historial SOAT"
          description="Controla pólizas vigentes, vencidas y sus soportes adjuntos."
        />
        <ErrorState title="No se pudieron cargar los registros SOAT" message={error} onRetry={loadData} />
      </div>
    );
  }

  const archivedPlates = new Set(
    motorcycles.filter((moto) => moto.isArchived).map((moto) => moto.plate)
  );
  const archivedRecordsCount = soatRecords.filter((record) => archivedPlates.has(record.motorcyclePlate)).length;
  const visibleRecords = showArchived
    ? soatRecords
    : soatRecords.filter((record) => !archivedPlates.has(record.motorcyclePlate));

  const filteredRecords = visibleRecords.filter((record) => {
    if (statusFilter === 'all') return true;
    const meta = getExpiryMeta({ startDate: record.issueDate, endDate: record.expiryDate });
    return meta.status === statusFilter;
  });

  return (
    <div className="page">
      <PageHeader
        icon={ShieldCheck}
        tone="green"
        title="Historial SOAT"
        description="Cada póliza con su vigencia, días restantes y soporte adjunto, en una sola vista."
        countLabel={`${filteredRecords.length} registro${filteredRecords.length === 1 ? '' : 's'}`}
        action={(
          <Link to="/soat/new" className="btn btn-primary btn--green">
            <Plus className="h-4 w-4" />
            Agregar SOAT
          </Link>
        )}
      />

      {soatRecords.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          tone="green"
          title="Aún no hay pólizas SOAT registradas"
          description="Registra la fecha de emisión y vencimiento de cada póliza para ver alertas antes de que expire."
          action={(
            <Link to="/soat/new" className="btn btn-primary btn--green">
              <Plus className="h-4 w-4" />
              Agregar primer SOAT
            </Link>
          )}
        />
      ) : (
        <>
          <div className="filter-row">
            <FilterChips options={FILTERS} value={statusFilter} onChange={setStatusFilter} tone="green" />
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
                tone="green"
                title="No hay pólizas SOAT de motos activas"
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
                icon={ShieldCheck}
                tone="green"
                title="No hay registros con este filtro"
                description="Prueba con otro estado para ver tus pólizas SOAT."
              />
            )
          ) : (
            <div className="record-grid">
              {filteredRecords.map((record) => {
                const meta = getExpiryMeta({ startDate: record.issueDate, endDate: record.expiryDate });
                const active = meta.daysRemaining >= 0;
                const hasAttachment = record.fileName && record.fileUrl;
                return (
                  <article key={record.id} className="record-card">
                    <div className="record-main">
                      <div className="record-head">
                        <span className={`record-icon ${active ? 'record-icon--green' : 'record-icon--red'}`}>
                          <ShieldCheck className="h-5 w-5" strokeWidth={1.9} />
                        </span>
                        <div className="record-head-copy">
                          <h2 className="record-title">{getMotorcycleLabel(record.motorcyclePlate)}</h2>
                          <p className="record-subtitle">Póliza SOAT</p>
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
                          <span className="meta-label"><Calendar className="h-4 w-4" />Emisión</span>
                          <span className="meta-value">{formatDate(record.issueDate)}</span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label"><Calendar className="h-4 w-4" />Vencimiento</span>
                          <span className="meta-value">{formatDate(record.expiryDate)}</span>
                        </div>
                        <div className="progress-line pt-1">
                          <div className="progress-track">
                            <div
                              className={`progress-fill ${STATUS_BAR[meta.status] || STATUS_BAR.unknown}`}
                              style={{ width: `${meta.progress}%` }}
                            />
                          </div>
                          <div className="progress-caption">
                            <span>Tiempo restante de cobertura</span>
                            <span>{meta.progress}%</span>
                          </div>
                        </div>
                        {hasAttachment ? (
                          <button
                            type="button"
                            onClick={() => viewAttachment(record.fileUrl, record.fileName)}
                            className="attachment-link attachment-link--green mt-1"
                          >
                            <Paperclip className="h-4 w-4" />
                            <span>{record.fileName}</span>
                            <Eye className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="record-actions">
                      <Link to={`/soat/edit/${record.id}`} className="record-action record-action--edit">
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

export default SOATHistory;
