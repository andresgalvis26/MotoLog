import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, Calendar, CheckCircle2, XCircle, Pencil, Trash2, Plus, Paperclip, Eye, AlertTriangle, X, ExternalLink } from 'lucide-react';
import { fetchTechnicalReviewRecords, deleteTechnicalReviewRecord } from '../../services/technicalReview';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { CardGridSkeleton, PageHeaderSkeleton } from '../ui/Skeleton';
import { getExpiryMeta } from '../../utils/expiry';

const STATUS_STYLE = {
  expired: { chip: 'bg-red-100 text-red-700', bar: 'bg-red-500', track: 'bg-red-100' },
  urgent: { chip: 'bg-amber-100 text-amber-700', bar: 'bg-amber-500', track: 'bg-amber-100' },
  warning: { chip: 'bg-yellow-100 text-yellow-700', bar: 'bg-yellow-500', track: 'bg-yellow-100' },
  healthy: { chip: 'bg-purple-100 text-purple-700', bar: 'bg-purple-500', track: 'bg-purple-100' },
  unknown: { chip: 'bg-slate-100 text-slate-700', bar: 'bg-slate-400', track: 'bg-slate-100' },
};

const FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'healthy', label: 'Vigentes' },
  { value: 'warning', label: '30 dias' },
  { value: 'urgent', label: '7 dias' },
  { value: 'expired', label: 'Vencidas' },
];

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];

const TechnicalReviewHistory = () => {
  const [reviewRecords, setReviewRecords] = useState([]);
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [preview, setPreview] = useState({ open: false, url: '', name: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [records, motos] = await Promise.all([
        fetchTechnicalReviewRecords(),
        fetchMotorcycles(),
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

  const isActive = (nextReviewDate) => {
    return new Date(nextReviewDate) >= new Date();
  };

  const viewAttachment = (fileUrl, fileName) => {
    if (!fileUrl) return;
    setPreview({ open: true, url: fileUrl, name: fileName || 'Soporte técnico-mecánico' });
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
      title: '¿Eliminar revisión T-M?',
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
          await deleteTechnicalReviewRecord(id);
          setReviewRecords(prev => prev.filter(r => r.id !== id));
          Swal.fire('Eliminado', 'Registro de revisión eliminado.', 'success');
        } catch (err) {
          Swal.fire('Error', err.message, 'error');
        }
      }
    });
  };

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
        <p className="mb-2 text-lg font-semibold text-red-500">Error al cargar registros T-M</p>
        <p className="text-sm text-slate-400">{error}</p>
        <button onClick={loadData} className="module-action-primary mt-5 bg-purple-600 hover:bg-purple-700">
          Reintentar
        </button>
      </div>
    );
  }

  const filteredRecords = reviewRecords.filter((record) => {
    if (statusFilter === 'all') return true;
    const meta = getExpiryMeta({ startDate: record.reviewDate, endDate: record.nextReviewDate });
    return meta.status === statusFilter;
  });

  return (
    <div className="module-page">
      <div className="module-hero">
        <div className="module-hero-inner">
          <div className="space-y-4">
            <span className="module-kicker">
              <ClipboardCheck className="h-4 w-4" />
              Estado técnico
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Revisión Técnico-Mecánica</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 md:text-base">
                Supervisa revisiones pasadas y próximas con una vista clara del estado de cada motocicleta.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <span className="module-count-pill">{filteredRecords.length} registro{filteredRecords.length !== 1 ? 's' : ''}</span>
            <Link to="/technical-review/new" className="module-action-primary bg-purple-600 hover:bg-purple-500">
              <Plus className="w-5 h-5" />
              Agregar Revisión
            </Link>
          </div>
        </div>
      </div>

      {reviewRecords.length === 0 ? (
        <div className="state-card">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-purple-600">
            <ClipboardCheck className="h-10 w-10" />
          </div>
          <p className="text-lg font-semibold text-slate-700">No hay registros de revisión técnico-mecánica.</p>
          <p className="mt-2 text-sm text-slate-500">Guarda fechas de revisión y próxima inspección para ver el estado al instante.</p>
          <Link to="/technical-review/new" className="module-action-primary mt-6 bg-purple-600 hover:bg-purple-700">Agregar primera revisión</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setStatusFilter(filter.value)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${statusFilter === filter.value ? 'bg-purple-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredRecords.map((record) => {
            const meta = getExpiryMeta({ startDate: record.reviewDate, endDate: record.nextReviewDate });
            const active = isActive(record.nextReviewDate);
            const hasAttachment = record.fileName && record.fileUrl;
            const style = STATUS_STYLE[meta.status] || STATUS_STYLE.unknown;
            return (
              <div key={record.id} className="surface-card surface-card-hover overflow-hidden">
                <div className={`h-2 bg-gradient-to-r ${active ? 'from-purple-500 to-fuchsia-400' : 'from-red-500 to-rose-400'}`} />
                <div className="p-6">
                  <div className="mb-4 flex items-start gap-3">
                    <div className={`rounded-2xl p-3 shadow-sm ${active ? 'bg-purple-50 text-purple-600' : 'bg-red-50 text-red-600'}`}>
                      <ClipboardCheck className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-slate-800">{getMotorcycleLabel(record.motorcyclePlate)}</h3>
                      <span className={`soft-chip mt-2 ${style.chip}`}>
                        {active ? <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> : <XCircle className="mr-1 h-3.5 w-3.5" />}
                        {active ? 'Vigente' : 'Vencida'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                    <div className="detail-row justify-between">
                      <span className="inline-flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-slate-400" />Estado</span>
                      <span className={`soft-chip ${style.chip}`}>{meta.label}</span>
                    </div>
                    <div className="detail-row justify-between">
                      <span className="inline-flex items-center gap-2"><Calendar className="h-4 w-4 text-slate-400" />Revisión</span>
                      <span className="soft-chip bg-amber-100 text-amber-800">{record.reviewDate}</span>
                    </div>
                    <div className="detail-row justify-between">
                      <span className="inline-flex items-center gap-2"><Calendar className="h-4 w-4 text-slate-400" />Próxima</span>
                      <span className={`soft-chip ${active ? 'bg-purple-100 text-purple-800' : 'bg-red-100 text-red-800'}`}>{record.nextReviewDate}</span>
                    </div>
                    <div>
                      <div className={`h-2 w-full overflow-hidden rounded-full ${style.track}`}>
                        <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${meta.progress}%` }} />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                        <span>Restante hasta la próxima revisión</span>
                        <span>{meta.progress}%</span>
                      </div>
                    </div>
                    <button
                      onClick={() => hasAttachment ? viewAttachment(record.fileUrl, record.fileName) : undefined}
                      disabled={!hasAttachment}
                      className={`flex w-full items-center gap-2 rounded-xl p-3 text-left transition-colors ${hasAttachment ? 'bg-white hover:bg-purple-50' : 'pointer-events-none invisible'}`}
                    >
                      <Paperclip className="h-4 w-4 shrink-0 text-purple-600" />
                      <span className="flex-1 truncate text-sm font-medium text-slate-700">{hasAttachment ? record.fileName : ''}</span>
                      <Eye className="h-4 w-4 shrink-0 text-purple-600" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                    <Link to={`/technical-review/edit/${record.id}`} className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 py-2 text-sm font-medium text-amber-700 transition-colors hover:bg-amber-100">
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
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-purple-600 to-fuchsia-400 px-5 py-4 text-white">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-100">Vista previa</p>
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
                  <Paperclip className="mb-4 h-10 w-10 text-purple-600" />
                  <p className="text-lg font-semibold text-slate-800">Vista previa no disponible</p>
                  <p className="mt-2 max-w-md text-sm text-slate-500">Este archivo no parece ser una imagen. Puedes abrirlo en una pestaña nueva si necesitas revisarlo.</p>
                  <a href={preview.url} target="_blank" rel="noreferrer" className="module-action-primary mt-6 bg-purple-600 hover:bg-purple-700">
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

export default TechnicalReviewHistory;
