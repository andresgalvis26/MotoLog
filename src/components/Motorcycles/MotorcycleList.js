import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  Bike,
  Camera,
  ClipboardCheck,
  Eye,
  History,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  fetchMotorcycles,
  deleteMotorcycle,
  archiveMotorcycle,
  unarchiveMotorcycle,
} from '../../services/motorcycles';
import { fetchSoatRecords } from '../../services/soat';
import { fetchTechnicalReviewRecords } from '../../services/technicalReview';
import Swal from 'sweetalert2';
import { CardGridSkeleton, PageHeaderSkeleton } from '../ui/Skeleton';
import { EmptyState, ErrorState, FilterChips, PageHeader } from '../ui/Primitives';
import { getExpiryMeta } from '../../utils/expiry';
import { formatDate } from '../../utils/format';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

const STATUS_STYLES = {
  expired: 'chip--red',
  urgent: 'chip--amber',
  warning: 'chip--amber',
  healthy: 'chip--green',
  unknown: 'chip--neutral',
};

const getLatestByPlate = (records, endDateKey) => {
  const map = new Map();
  records.forEach((record) => {
    const existing = map.get(record.motorcyclePlate);
    if (!existing || new Date(record[endDateKey]) > new Date(existing[endDateKey])) {
      map.set(record.motorcyclePlate, record);
    }
  });
  return map;
};

const MotorcycleList = () => {
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewPhoto, setViewPhoto] = useState(null);
  const [documentStatus, setDocumentStatus] = useState({});
  const [viewFilter, setViewFilter] = useState('active');

  useBodyScrollLock(Boolean(viewPhoto));

  const loadMotorcycles = async () => {
    try {
      setLoading(true);
      const [data, soatRecords, tmRecords] = await Promise.all([
        fetchMotorcycles({ includeArchived: true }),
        fetchSoatRecords(),
        fetchTechnicalReviewRecords(),
      ]);

      const latestSoat = getLatestByPlate(soatRecords, 'expiryDate');
      const latestTm = getLatestByPlate(tmRecords, 'nextReviewDate');

      const nextDocumentStatus = {};
      data.forEach((moto) => {
        const soat = latestSoat.get(moto.plate);
        const tm = latestTm.get(moto.plate);
        nextDocumentStatus[moto.plate] = {
          soat: soat ? getExpiryMeta({ startDate: soat.issueDate, endDate: soat.expiryDate }) : null,
          tm: tm ? getExpiryMeta({ startDate: tm.reviewDate, endDate: tm.nextReviewDate }) : null,
        };
      });

      setMotorcycles(data);
      setDocumentStatus(nextDocumentStatus);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMotorcycles();
  }, []);

  const handleDelete = (plate, brand, model) => {
    Swal.fire({
      title: '¿Eliminar motocicleta?',
      html: `Se eliminará <strong>${brand} ${model} (${plate})</strong> y todos sus registros asociados. Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#c8342e',
      cancelButtonColor: '#6a756e',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteMotorcycle(plate);
          setMotorcycles((prev) => prev.filter((m) => m.plate !== plate));
          Swal.fire('Eliminada', 'Motocicleta eliminada correctamente.', 'success');
        } catch (err) {
          Swal.fire('Error', err.message, 'error');
        }
      }
    });
  };

  const handleArchive = (moto) => {
    Swal.fire({
      title: '¿Archivar motocicleta?',
      html: `La <strong>${moto.brand} ${moto.model} (${moto.plate})</strong> dejará de aparecer en la flota activa y no generará alertas. Todos sus documentos, registros e historial se conservan y puedes reactivarla cuando quieras.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#2457c5',
      cancelButtonColor: '#6a756e',
      confirmButtonText: 'Sí, archivar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const updated = await archiveMotorcycle(moto.plate);
          setMotorcycles((prev) => prev.map((item) => (
            item.plate === moto.plate
              ? {
                ...item,
                ...(updated || {}),
                isArchived: true,
                archivedAt: updated?.archivedAt || new Date().toISOString(),
              }
              : item
          )));
          Swal.fire('Archivada', 'La moto se guardó en el historial y salió de la flota activa.', 'success');
        } catch (err) {
          Swal.fire('Error', err.message, 'error');
        }
      }
    });
  };

  const handleUnarchive = (moto) => {
    Swal.fire({
      title: '¿Reactivar motocicleta?',
      html: `La <strong>${moto.brand} ${moto.model} (${moto.plate})</strong> volverá a la flota activa y sus documentos y mantenimientos volverán a mostrar alertas.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#147a56',
      cancelButtonColor: '#6a756e',
      confirmButtonText: 'Sí, reactivar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const updated = await unarchiveMotorcycle(moto.plate);
          setMotorcycles((prev) => prev.map((item) => (
            item.plate === moto.plate
              ? {
                ...item,
                ...(updated || {}),
                isArchived: false,
                archivedAt: null,
              }
              : item
          )));
          Swal.fire('Reactivada', 'La moto volvió a la flota activa.', 'success');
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
        <CardGridSkeleton cards={6} detailRows={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <PageHeader icon={Bike} tone="blue" title="Motos" description="Gestiona el garaje y el estado documental de cada motocicleta." />
        <ErrorState title="No se pudieron cargar tus motos" message={error} onRetry={loadMotorcycles} />
      </div>
    );
  }

  const activeCount = motorcycles.filter((moto) => !moto.isArchived).length;
  const archivedCount = motorcycles.length - activeCount;
  const filteredMotorcycles = motorcycles.filter((moto) => {
    if (viewFilter === 'active') return !moto.isArchived;
    if (viewFilter === 'archived') return moto.isArchived;
    return true;
  });

  const filterOptions = [
    { value: 'active', label: `Activas (${activeCount})` },
    { value: 'archived', label: `Archivadas (${archivedCount})` },
    { value: 'all', label: `Todas (${motorcycles.length})` },
  ];

  return (
    <div className="page">
      <PageHeader
        icon={Bike}
        tone="blue"
        title="Motos"
        description="Cada moto con su foto, sus documentos al día y acceso directo a su historial completo."
        countLabel={`${activeCount} activa${activeCount === 1 ? '' : 's'}${archivedCount ? ` · ${archivedCount} archivada${archivedCount === 1 ? '' : 's'}` : ''}`}
        action={(
          <Link to="/motorcycles/new" className="btn btn-primary btn--blue">
            <Plus className="h-4 w-4" />
            Agregar moto
          </Link>
        )}
      />

      {motorcycles.length === 0 ? (
        <EmptyState
          icon={Bike}
          title="Tu garaje está listo para la primera moto"
          description="Registra marca, modelo, placa y una foto para empezar a llevar el control de sus documentos y mantenimientos."
          action={(
            <Link to="/motorcycles/new" className="btn btn-primary btn--blue">
              <Plus className="h-4 w-4" />
              Registrar primera moto
            </Link>
          )}
        />
      ) : (
        <>
          <FilterChips options={filterOptions} value={viewFilter} onChange={setViewFilter} tone="blue" />

          {filteredMotorcycles.length === 0 ? (
            <EmptyState
              icon={Archive}
              tone="blue"
              title={viewFilter === 'archived' ? 'No tienes motos archivadas' : 'No tienes motos activas'}
              description={viewFilter === 'archived'
                ? 'Cuando archives una moto, la conservarás aquí con todo su historial y podrás reactivarla cuando quieras.'
                : 'Registra una moto o reactiva una archivada para volver a verla en tu flota activa.'}
              action={viewFilter === 'active' ? (
                <Link to="/motorcycles/new" className="btn btn-primary btn--blue">
                  <Plus className="h-4 w-4" />
                  Registrar moto
                </Link>
              ) : null}
            />
          ) : (
            <div className="moto-grid">
              {filteredMotorcycles.map((moto) => {
                const hasPhoto = Boolean(moto.photoUrl);
                const archived = Boolean(moto.isArchived);
                const docs = documentStatus[moto.plate] || {};
                const hasExpired = docs.soat?.status === 'expired' || docs.tm?.status === 'expired';
                const hasUpcoming = ['urgent', 'warning'].includes(docs.soat?.status) || ['urgent', 'warning'].includes(docs.tm?.status);
                return (
                  <article key={moto.plate} className={`moto-card ${archived ? 'moto-card--archived' : ''}`}>
                    <div className={`moto-media ${hasPhoto ? '' : 'moto-media--empty'}`}>
                      {archived ? (
                        <span className="moto-archived-badge">
                          <Archive className="h-3.5 w-3.5" />
                          Archivada
                        </span>
                      ) : null}
                      {hasPhoto ? (
                        <>
                          <img src={moto.photoUrl} alt={`${moto.brand} ${moto.model}`} loading="lazy" decoding="async" />
                          <button
                            type="button"
                            className="photo-view-btn"
                            onClick={() => setViewPhoto(moto.photoUrl)}
                            aria-label={`Ver foto de ${moto.brand} ${moto.model}`}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <div className="moto-photo-placeholder">
                          <Camera strokeWidth={1.6} />
                          Sin foto
                        </div>
                      )}
                      <span className="moto-plate-badge">{moto.plate}</span>
                    </div>

                    <div className="moto-body">
                      <div>
                        <h2 className="moto-name">{moto.brand} {moto.model}</h2>
                        <p className="moto-sub">Color: {moto.color || 'No registrado'}</p>
                      </div>

                      {archived ? (
                        <p className="moto-archived-note">
                          <Archive className="h-3.5 w-3.5" />
                          {moto.archivedAt
                            ? `Guardada en historial el ${formatDate(moto.archivedAt)}`
                            : 'Guardada en historial'}
                        </p>
                      ) : null}

                      {!archived && (hasExpired || hasUpcoming) ? (
                        <div className="flex flex-wrap gap-1.5">
                          {hasExpired ? (
                            <span className="chip chip--red">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Documentos vencidos
                            </span>
                          ) : null}
                          {!hasExpired && hasUpcoming ? (
                            <span className="chip chip--amber">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Próximo a vencer
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      <div className="moto-docs">
                        <div className="moto-doc-row">
                          <span className="moto-doc-name">
                            <ShieldCheck className="h-4 w-4 text-[var(--green)]" />
                            SOAT
                          </span>
                          <span className={`chip ${archived ? 'chip--neutral' : (docs.soat ? STATUS_STYLES[docs.soat.status] : STATUS_STYLES.unknown)}`}>
                            {docs.soat ? docs.soat.label : 'Sin registro'}
                          </span>
                        </div>
                        <div className="moto-doc-row">
                          <span className="moto-doc-name">
                            <ClipboardCheck className="h-4 w-4 text-[var(--purple)]" />
                            Revisión T-M
                          </span>
                          <span className={`chip ${archived ? 'chip--neutral' : (docs.tm ? STATUS_STYLES[docs.tm.status] : STATUS_STYLES.unknown)}`}>
                            {docs.tm ? docs.tm.label : 'Sin registro'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {archived ? (
                      <div className="record-actions record-actions--3">
                        <Link to={`/motorcycles/${encodeURIComponent(moto.plate)}/history`} className="record-action record-action--history">
                          <History className="h-4 w-4" />
                          Historial
                        </Link>
                        <button type="button" onClick={() => handleUnarchive(moto)} className="record-action record-action--restore">
                          <RotateCcw className="h-4 w-4" />
                          Reactivar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(moto.plate, moto.brand, moto.model)}
                          className="record-action record-action--delete"
                        >
                          <Trash2 className="h-4 w-4" />
                          Eliminar
                        </button>
                      </div>
                    ) : (
                      <div className="record-actions record-actions--3">
                        <Link to={`/motorcycles/edit/${encodeURIComponent(moto.plate)}`} className="record-action record-action--edit">
                          <Pencil className="h-4 w-4" />
                          Editar
                        </Link>
                        <Link to={`/motorcycles/${encodeURIComponent(moto.plate)}/history`} className="record-action record-action--history">
                          <History className="h-4 w-4" />
                          Historial
                        </Link>
                        <button type="button" onClick={() => handleArchive(moto)} className="record-action record-action--archive">
                          <Archive className="h-4 w-4" />
                          Archivar
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {viewPhoto ? (
        <div className="modal-backdrop" onClick={() => setViewPhoto(null)}>
          <div className="photo-lightbox-panel" role="dialog" aria-modal="true" aria-label="Foto de la motocicleta" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="icon-btn photo-lightbox-close"
              onClick={() => setViewPhoto(null)}
              aria-label="Cerrar foto"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={viewPhoto} alt="Foto de la motocicleta" decoding="async" />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default MotorcycleList;
