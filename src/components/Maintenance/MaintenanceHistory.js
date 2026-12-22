import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Calendar,
  DollarSign,
  Eye,
  FileText,
  Gauge,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react';
import { fetchMaintenanceRecords, deleteMaintenanceRecord } from '../../services/maintenance';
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
import { formatCurrency, formatDate, formatKm } from '../../utils/format';

const FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'scheduled', label: 'Con próximo control' },
  { value: 'attachment', label: 'Con soporte' },
  { value: 'cost', label: 'Con costo' },
];

const hasNextControl = (record) => (
  record.nextMaintenanceMileage != null || Boolean(record.nextMaintenanceDate)
);

const MaintenanceHistory = () => {
  const [records, setRecords] = useState([]);
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showArchived, setShowArchived] = useState(false);
  const [preview, setPreview] = useState({ open: false, url: '', name: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [items, motos] = await Promise.all([
        fetchMaintenanceRecords(),
        fetchMotorcycles({ includeArchived: true }),
      ]);
      setRecords(items);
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
    setPreview({ open: true, url: fileUrl, name: fileName || 'Soporte de mantenimiento' });
  };

  const closePreview = useCallback(() => {
    setPreview({ open: false, url: '', name: '' });
  }, []);

  const handleDelete = (id) => {
    Swal.fire({
      title: '¿Eliminar registro de mantenimiento?',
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
          await deleteMaintenanceRecord(id);
          setRecords((prev) => prev.filter((r) => r.id !== id));
          Swal.fire('Eliminado', 'Registro de mantenimiento eliminado.', 'success');
        } catch (err) {
          Swal.fire('Error', err.message, 'error');
        }
      }
    });
  };

  const archivedPlates = new Set(
    motorcycles.filter((moto) => moto.isArchived).map((moto) => moto.plate)
  );
  const archivedRecordsCount = records.filter((record) => archivedPlates.has(record.motorcyclePlate)).length;
  const visibleRecords = showArchived
    ? records
    : records.filter((record) => !archivedPlates.has(record.motorcyclePlate));

  const sortedRecords = [...visibleRecords].sort((a, b) => {
    const aPriority = hasNextControl(a) && !a.nextMaintenanceCompleted ? 0 : 1;
    const bPriority = hasNextControl(b) && !b.nextMaintenanceCompleted ? 0 : 1;
    if (aPriority !== bPriority) return aPriority - bPriority;

    const dateA = a.nextMaintenanceDate ? new Date(a.nextMaintenanceDate).getTime() : Number.POSITIVE_INFINITY;
    const dateB = b.nextMaintenanceDate ? new Date(b.nextMaintenanceDate).getTime() : Number.POSITIVE_INFINITY;
    if (dateA !== dateB) return dateA - dateB;

    const kmA = a.nextMaintenanceMileage ?? Number.POSITIVE_INFINITY;
    const kmB = b.nextMaintenanceMileage ?? Number.POSITIVE_INFINITY;
    if (kmA !== kmB) return kmA - kmB;

    return new Date(b.maintenanceDate) - new Date(a.maintenanceDate);
  });

  const filteredRecords = sortedRecords.filter((record) => {
    if (filter === 'all') return true;
    if (filter === 'scheduled') return hasNextControl(record) && !record.nextMaintenanceCompleted;
    if (filter === 'attachment') return Boolean(record.fileName && record.fileUrl);
    if (filter === 'cost') return record.cost != null;
    return true;
  });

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
          icon={Wrench}
          tone="orange"
          title="Historial de mantenimiento"
          description="Organiza servicios, costos y próximos controles de tus motos."
        />
        <ErrorState title="No se pudieron cargar los mantenimientos" message={error} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        icon={Wrench}
        tone="orange"
        title="Historial de mantenimiento"
        description="Servicios, costos, soportes y próximos controles de taller en una vista ordenada."
        countLabel={`${filteredRecords.length} registro${filteredRecords.length === 1 ? '' : 's'}`}
        action={(
          <Link to="/maintenance/new" className="btn btn-primary btn--orange">
            <Plus className="h-4 w-4" />
            Agregar mantenimiento
          </Link>
        )}
      />

      {records.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="Aún no hay mantenimientos registrados"
          description="Empieza con un cambio de aceite, llantas, frenos o cualquier servicio importante para llevar el control."
          action={(
            <Link to="/maintenance/new" className="btn btn-primary btn--orange">
              <Plus className="h-4 w-4" />
              Agregar primer mantenimiento
            </Link>
          )}
        />
      ) : (
        <>
          <div className="filter-row">
            <FilterChips options={FILTERS} value={filter} onChange={setFilter} tone="orange" />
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
                tone="orange"
                title="No hay mantenimientos de motos activas"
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
                icon={Wrench}
                title="No hay mantenimientos con este filtro"
                description="Prueba con otro filtro para ver el resto de los registros."
              />
            )
          ) : (
            <div className="record-grid">
              {filteredRecords.map((record) => {
                const hasAttachment = record.fileName && record.fileUrl;
                const nextScheduled = hasNextControl(record) && !record.nextMaintenanceCompleted;
                const nextDone = hasNextControl(record) && record.nextMaintenanceCompleted;
                return (
                  <article key={record.id} className="record-card">
                    <div className="record-main">
                      <div className="record-head">
                        <span className="record-icon record-icon--orange">
                          <Wrench className="h-5 w-5" strokeWidth={1.9} />
                        </span>
                        <div className="record-head-copy">
                          <h2 className="record-title">{getMotorcycleLabel(record.motorcyclePlate)}</h2>
                          <p className="record-subtitle">{record.maintenanceType}</p>
                          <div className="record-chips">
                            {nextScheduled ? <span className="chip chip--blue">Próximo control</span> : null}
                            {nextDone ? <span className="chip chip--green">Control realizado</span> : null}
                            {!hasNextControl(record) ? <span className="chip chip--neutral">Sin programar</span> : null}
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
                          <span className="meta-label"><Calendar className="h-4 w-4" />Fecha</span>
                          <span className="meta-value">{formatDate(record.maintenanceDate)}</span>
                        </div>
                        {record.mileage != null ? (
                          <div className="meta-row">
                            <span className="meta-label"><Gauge className="h-4 w-4" />Kilometraje</span>
                            <span className="meta-value">{formatKm(record.mileage)}</span>
                          </div>
                        ) : null}
                        {record.description ? (
                          <div className="meta-block">
                            <span className="meta-label"><FileText className="h-4 w-4" />Descripción</span>
                            <span className="meta-block-text">{record.description}</span>
                          </div>
                        ) : null}

                        {nextScheduled ? (
                          <div className="next-service">
                            <div className="next-service-head">
                              <span className="next-service-title">Próximo control</span>
                              <span className="chip chip--amber">Pendiente</span>
                            </div>
                            <div className="next-service-values">
                              {record.nextMaintenanceMileage != null ? <span>{formatKm(record.nextMaintenanceMileage)}</span> : null}
                              {record.nextMaintenanceDate ? <span>{formatDate(record.nextMaintenanceDate)}</span> : null}
                            </div>
                            <span className="next-service-hint">
                              {record.nextMaintenanceMileage != null && record.nextMaintenanceDate
                                ? 'Lo que se cumpla primero: kilometraje o fecha.'
                                : record.nextMaintenanceMileage != null
                                  ? 'Control programado por kilometraje.'
                                  : 'Control programado por fecha.'}
                            </span>
                          </div>
                        ) : null}

                        {nextDone ? (
                          <div className="next-service is-done">
                            <div className="next-service-head">
                              <span className="next-service-title">Control realizado</span>
                              <span className="chip chip--green">Atendido</span>
                            </div>
                            <div className="next-service-values">
                              {record.nextMaintenanceMileage != null ? <span>{formatKm(record.nextMaintenanceMileage)}</span> : null}
                              {record.nextMaintenanceDate ? <span>{formatDate(record.nextMaintenanceDate)}</span> : null}
                            </div>
                          </div>
                        ) : null}

                        {record.cost != null ? (
                          <div className="meta-row">
                            <span className="meta-label"><DollarSign className="h-4 w-4" />Costo</span>
                            <span className="meta-value">{formatCurrency(record.cost)}</span>
                          </div>
                        ) : null}

                        {hasAttachment ? (
                          <button
                            type="button"
                            onClick={() => viewAttachment(record.fileUrl, record.fileName)}
                            className="attachment-link attachment-link--orange mt-1"
                          >
                            <Paperclip className="h-4 w-4" />
                            <span>{record.fileName}</span>
                            <Eye className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="record-actions">
                      <Link to={`/maintenance/edit/${record.id}`} className="record-action record-action--edit">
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

export default MaintenanceHistory;
