import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Calendar, Gauge, DollarSign, FileText, Pencil, Trash2, Plus, Paperclip, Eye, Filter, X, ExternalLink } from 'lucide-react';
import { fetchMaintenanceRecords, deleteMaintenanceRecord } from '../../services/maintenance';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { CardGridSkeleton, PageHeaderSkeleton } from '../ui/Skeleton';

const FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'scheduled', label: 'Con proximo control' },
  { value: 'attachment', label: 'Con soporte' },
  { value: 'cost', label: 'Con costo' },
];

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];

const MaintenanceHistory = () => {
  const [records, setRecords] = useState([]);
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [preview, setPreview] = useState({ open: false, url: '', name: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [items, motos] = await Promise.all([
        fetchMaintenanceRecords(),
        fetchMotorcycles(),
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

  useEffect(() => {
    if (!preview.open) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setPreview({ open: false, url: '', name: '' });
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [preview.open]);

  const getMotorcycleLabel = (plate) => {
    const moto = motorcycles.find(m => m.plate === plate);
    return moto ? `${moto.brand} ${moto.model} (${moto.plate})` : plate;
  };

  const viewAttachment = (fileUrl, fileName) => {
    if (!fileUrl) return;
    setPreview({ open: true, url: fileUrl, name: fileName || 'Soporte de mantenimiento' });
  };

  const closePreview = () => {
    setPreview({ open: false, url: '', name: '' });
  };

  const isImageAttachment = (fileUrl, fileName) => {
    if (!fileUrl) return false;
    if (fileUrl.startsWith('data:image/')) return true;

    const target = (fileName || fileUrl).toLowerCase();
    return IMAGE_EXTENSIONS.some((extension) => target.includes(extension));
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: '¿Eliminar registro de mantenimiento?',
      text: 'No podrás revertir esta acción.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteMaintenanceRecord(id);
          setRecords(prev => prev.filter(r => r.id !== id));
          Swal.fire('Eliminado', 'Registro de mantenimiento eliminado.', 'success');
        } catch (err) {
          Swal.fire('Error', err.message, 'error');
        }
      }
    });
  };

  const formatCurrency = (value) => {
    if (!value) return '-';
    return `$${parseFloat(value).toLocaleString('es-CO')}`;
  };

  const sortedRecords = [...records].sort((a, b) => {
    const aPriority = a.nextMaintenanceMileage != null && !a.nextMaintenanceCompleted ? 0 : 1;
    const bPriority = b.nextMaintenanceMileage != null && !b.nextMaintenanceCompleted ? 0 : 1;

    if (aPriority !== bPriority) return aPriority - bPriority;

    if (a.nextMaintenanceMileage != null && b.nextMaintenanceMileage != null && a.nextMaintenanceMileage !== b.nextMaintenanceMileage) {
      return a.nextMaintenanceMileage - b.nextMaintenanceMileage;
    }

    return new Date(b.maintenanceDate) - new Date(a.maintenanceDate);
  });

  const filteredRecords = sortedRecords.filter((record) => {
    if (filter === 'all') return true;
    if (filter === 'scheduled') return record.nextMaintenanceMileage != null && !record.nextMaintenanceCompleted;
    if (filter === 'attachment') return Boolean(record.fileName && record.fileUrl);
    if (filter === 'cost') return record.cost != null;
    return true;
  });

  if (loading) {
    return (
      <div className="module-page">
        <PageHeaderSkeleton />
        <CardGridSkeleton cards={6} detailRows={4} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card">
        <p className="mb-2 text-lg font-semibold text-red-500">Error al cargar registros de mantenimiento</p>
        <p className="text-sm text-slate-400">{error}</p>
        <button onClick={loadData} className="module-action-primary mt-5 bg-orange-600 hover:bg-orange-700">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="module-page">
      <div className="module-hero">
        <div className="module-hero-inner">
          <div className="space-y-4">
            <span className="module-kicker">
              <Wrench className="h-4 w-4" />
              Taller y servicios
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Historial de Mantenimiento</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 md:text-base">
                Organiza servicios, costos y próximos hitos de kilometraje con una vista más ejecutiva.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <span className="module-count-pill">{filteredRecords.length} registro{filteredRecords.length !== 1 ? 's' : ''}</span>
            <Link to="/maintenance/new" className="module-action-primary bg-orange-600 hover:bg-orange-500">
              <Plus className="w-5 h-5" />
              Agregar Mantenimiento
            </Link>
          </div>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="state-card">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <Wrench className="h-10 w-10" />
          </div>
          <p className="text-lg font-semibold text-slate-700">No hay registros de mantenimiento.</p>
          <p className="mt-2 text-sm text-slate-500">Empieza registrando cambios de aceite, llantas, frenos o cualquier servicio importante.</p>
          <Link to="/maintenance/new" className="module-action-primary mt-6 bg-orange-600 hover:bg-orange-700">Agregar primer mantenimiento</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:bg-slate-800 dark:text-slate-300">
              <Filter className="h-3.5 w-3.5" />
              Filtrar
            </span>
            {FILTERS.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${filter === item.value ? 'bg-orange-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredRecords.map((record) => {
            const hasAttachment = record.fileName && record.fileUrl;
            return (
              <div key={record.id} className="surface-card surface-card-hover overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-orange-500 to-amber-400" />
                <div className="p-6">
                  <div className="mb-4 flex items-start gap-3">
                    <div className="rounded-2xl bg-orange-50 p-3 text-orange-600 shadow-sm">
                      <Wrench className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-slate-800">{getMotorcycleLabel(record.motorcyclePlate)}</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="soft-chip bg-orange-100 text-orange-700">{record.maintenanceType}</span>
                        {(record.nextMaintenanceMileage != null || record.nextMaintenanceDate) && (
                          <span className={`soft-chip ${record.nextMaintenanceCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                            {record.nextMaintenanceCompleted ? 'Control realizado' : 'Próximo control'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                    <div className="detail-row justify-between">
                      <span className="inline-flex items-center gap-2"><Calendar className="h-4 w-4 text-slate-400" />Fecha</span>
                      <span className="soft-chip bg-amber-100 text-amber-800">{record.maintenanceDate}</span>
                    </div>
                    {record.mileage != null && <div className="detail-row"><Gauge className="h-4 w-4 text-slate-400" /><span><strong>Kilometraje:</strong> {record.mileage} km</span></div>}
                    {(record.nextMaintenanceMileage != null || record.nextMaintenanceDate) && !record.nextMaintenanceCompleted && (
                      <div className="rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-blue-500/10 p-4 ring-1 ring-blue-200/60 dark:ring-blue-500/25">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                            <Calendar className="h-3 w-3" />
                            Próximo control
                          </span>
                          <span className="soft-chip bg-amber-100 text-amber-700">Pendiente</span>
                        </div>
                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-blue-800 dark:text-blue-200">
                          {record.nextMaintenanceMileage != null && (
                            <span className="inline-flex items-center gap-1.5"><Gauge className="h-4 w-4 text-blue-600" />{record.nextMaintenanceMileage} km</span>
                          )}
                          {record.nextMaintenanceDate && (
                            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4 text-blue-600" />{record.nextMaintenanceDate}</span>
                          )}
                        </div>
                        <p className="mt-2 text-xs text-blue-600/70 dark:text-blue-400/70">
                          {record.nextMaintenanceMileage && record.nextMaintenanceDate
                            ? 'Lo que se cumpla primero: kilometraje o fecha.'
                            : record.nextMaintenanceMileage
                              ? 'Control programado por kilometraje.'
                              : 'Control programado por fecha.'}
                        </p>
                      </div>
                    )}
                    {(record.nextMaintenanceMileage != null || record.nextMaintenanceDate) && record.nextMaintenanceCompleted && (
                      <div className="detail-row"><Wrench className="h-4 w-4 text-slate-400" /><span><strong>Estado:</strong> Control realizado</span></div>
                    )}
                    {record.cost != null && <div className="detail-row"><DollarSign className="h-4 w-4 text-slate-400" /><span><strong>Costo:</strong> {formatCurrency(record.cost)}</span></div>}
                    {record.description && <div className="detail-row items-start"><FileText className="mt-0.5 h-4 w-4 text-slate-400" /><span>{record.description}</span></div>}
                    <button
                      onClick={() => hasAttachment ? viewAttachment(record.fileUrl, record.fileName) : undefined}
                      disabled={!hasAttachment}
                      className={`flex w-full items-center gap-2 rounded-xl p-3 text-left transition-colors ${hasAttachment ? 'bg-white hover:bg-orange-50' : 'pointer-events-none invisible'}`}
                    >
                      <Paperclip className="h-4 w-4 shrink-0 text-orange-600" />
                      <span className="flex-1 truncate text-sm font-medium text-slate-700">{hasAttachment ? record.fileName : ''}</span>
                      <Eye className="h-4 w-4 shrink-0 text-orange-600" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                    <Link to={`/maintenance/edit/${record.id}`} className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 py-2 text-sm font-medium text-amber-700 transition-colors hover:bg-amber-100">
                      <Pencil className="w-4 h-4" />
                      Editar
                    </Link>
                    <button onClick={() => handleDelete(record.id)} className="flex items-center justify-center gap-1.5 rounded-xl bg-red-50 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-100">
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        </>
      )}

      {preview.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm" onClick={closePreview}>
          <div className="relative w-full max-w-4xl overflow-hidden rounded-[28px] bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-orange-500 to-amber-400 px-5 py-4 text-white">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-100">Vista previa</p>
                <h3 className="truncate text-base font-semibold md:text-lg">{preview.name}</h3>
              </div>
              <button onClick={closePreview} className="rounded-full bg-white/15 p-2 transition-colors hover:bg-white/25" aria-label="Cerrar vista previa">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[80vh] overflow-auto bg-slate-100 p-4 md:p-6">
              {isImageAttachment(preview.url, preview.name) ? (
                <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-sm">
                  <img src={preview.url} alt={preview.name} className="max-h-[68vh] w-full rounded-2xl object-contain" />
                </div>
              ) : (
                <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <Paperclip className="mb-4 h-10 w-10 text-orange-500" />
                  <p className="text-lg font-semibold text-slate-800">Vista previa no disponible</p>
                  <p className="mt-2 max-w-md text-sm text-slate-500">Este archivo no parece ser una imagen. Puedes abrirlo en una pestaña nueva si necesitas revisarlo.</p>
                  <a href={preview.url} target="_blank" rel="noreferrer" className="module-action-primary mt-6 bg-orange-600 hover:bg-orange-700">
                    <ExternalLink className="h-4 w-4" />
                    Abrir archivo
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenanceHistory;
