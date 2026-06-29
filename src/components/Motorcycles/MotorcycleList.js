import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bike, Palette, CreditCard, Pencil, Trash2, History, Plus, Eye, Camera, ShieldCheck, ClipboardCheck, AlertTriangle } from 'lucide-react';
import { fetchMotorcycles, deleteMotorcycle } from '../../services/motorcycles';
import { fetchSoatRecords } from '../../services/soat';
import { fetchTechnicalReviewRecords } from '../../services/technicalReview';
import Swal from 'sweetalert2';
import { CardGridSkeleton, PageHeaderSkeleton } from '../ui/Skeleton';
import { getExpiryMeta } from '../../utils/expiry';

const STATUS_STYLES = {
  expired: 'bg-red-100 text-red-700',
  urgent: 'bg-amber-100 text-amber-700',
  warning: 'bg-yellow-100 text-yellow-700',
  healthy: 'bg-emerald-100 text-emerald-700',
  unknown: 'bg-slate-100 text-slate-700',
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

  const loadMotorcycles = async () => {
    try {
      setLoading(true);
      const [data, soatRecords, tmRecords] = await Promise.all([
        fetchMotorcycles(),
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
      html: `Se eliminará <strong>${brand} ${model} (${plate})</strong> y todos sus registros asociados.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteMotorcycle(plate);
          setMotorcycles(prev => prev.filter(m => m.plate !== plate));
          Swal.fire('Eliminada', 'Motocicleta eliminada correctamente.', 'success');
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
        <CardGridSkeleton cards={6} detailRows={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card">
        <p className="mb-2 text-lg font-semibold text-red-500">Error al cargar motocicletas</p>
        <p className="text-sm text-slate-400">{error}</p>
        <button onClick={loadMotorcycles} className="module-action-primary mt-5 bg-blue-600 hover:bg-blue-700">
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
              <Bike className="h-4 w-4" />
              Flota MotoLog
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Mis Motocicletas</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 md:text-base">
                Gestiona tu garaje con una vista más clara de cada moto, su identidad visual y accesos rápidos.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <span className="module-count-pill">
              {motorcycles.length} motocicleta{motorcycles.length !== 1 ? 's' : ''}
            </span>
            <Link
              to="/motorcycles/new"
              className="module-action-primary bg-blue-600 hover:bg-blue-500"
            >
              <Plus className="w-5 h-5" />
              Agregar Motocicleta
            </Link>
          </div>
        </div>
      </div>

      {motorcycles.length === 0 ? (
        <div className="state-card">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Bike className="h-10 w-10" />
          </div>
          <p className="text-lg font-semibold text-slate-700">No hay motocicletas registradas.</p>
          <p className="mt-2 text-sm text-slate-500">Empieza tu garaje agregando la primera moto con su foto y datos clave.</p>
          <Link
            to="/motorcycles/new"
            className="module-action-primary mt-6 bg-blue-600 hover:bg-blue-700"
          >
            Registrar primera motocicleta
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {motorcycles.map((moto) => {
            const hasPhoto = moto.photoUrl;
            const docs = documentStatus[moto.plate] || {};
            const hasExpired = docs.soat?.status === 'expired' || docs.tm?.status === 'expired';
            const hasUpcoming = ['urgent', 'warning'].includes(docs.soat?.status) || ['urgent', 'warning'].includes(docs.tm?.status);
            return (
              <div
                key={moto.plate}
                className="surface-card surface-card-hover group overflow-hidden"
              >
                <div className="relative h-52 overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50">
                  {hasPhoto ? (
                    <>
                      <img
                        src={moto.photoUrl}
                        alt={`${moto.brand} ${moto.model}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/60 to-transparent" />
                      <button
                        onClick={() => setViewPhoto(moto.photoUrl)}
                        className="absolute right-3 top-3 rounded-xl bg-black/45 p-2 text-white opacity-0 transition-all hover:bg-black/65 group-hover:opacity-100"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center text-slate-300">
                      <div className="mb-3 rounded-full bg-white p-4 shadow-sm">
                        <Camera className="h-8 w-8" />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-[0.18em]">Sin foto</span>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="mb-4 flex items-start gap-3">
                    <div className="rounded-2xl bg-blue-50 p-3 text-blue-600 shadow-sm">
                      <Bike className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-slate-800">{moto.brand} {moto.model}</h3>
                      <span className="soft-chip mt-2 bg-slate-100 text-slate-700">Placa {moto.plate}</span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {hasExpired && (
                          <span className="soft-chip bg-red-100 text-red-700">
                            <AlertTriangle className="mr-1 h-3.5 w-3.5" />
                            Documentos vencidos
                          </span>
                        )}
                        {!hasExpired && hasUpcoming && (
                          <span className="soft-chip bg-amber-100 text-amber-700">
                            <AlertTriangle className="mr-1 h-3.5 w-3.5" />
                            Proximo a vencer
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2 rounded-2xl bg-slate-50 p-4">
                    <div className="detail-row">
                      <CreditCard className="h-4 w-4 shrink-0 text-slate-400" />
                      <span><strong>Placa:</strong> {moto.plate}</span>
                    </div>
                    <div className="detail-row">
                      <Palette className="h-4 w-4 shrink-0 text-slate-400" />
                      <span><strong>Color:</strong> {moto.color || 'No registrado'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className={`soft-chip ${docs.soat ? STATUS_STYLES[docs.soat.status] : STATUS_STYLES.unknown}`}>
                        <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                        SOAT {docs.soat ? docs.soat.label : 'Sin registro'}
                      </span>
                      <span className={`soft-chip ${docs.tm ? STATUS_STYLES[docs.tm.status] : STATUS_STYLES.unknown}`}>
                        <ClipboardCheck className="mr-1 h-3.5 w-3.5" />
                        T-M {docs.tm ? docs.tm.label : 'Sin registro'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
                    <Link
                      to={`/motorcycles/edit/${moto.plate}`}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 py-2 text-sm font-medium text-amber-700 transition-colors hover:bg-amber-100"
                    >
                      <Pencil className="w-4 h-4" />
                      Editar
                    </Link>
                    <Link
                      to={`/motorcycles/${moto.plate}/history`}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 py-2 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
                    >
                      <History className="w-4 h-4" />
                      Historial
                    </Link>
                    <button
                      onClick={() => handleDelete(moto.plate, moto.brand, moto.model)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-red-50 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setViewPhoto(null)}
        >
          <div className="relative max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setViewPhoto(null)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 transition-colors text-sm font-medium"
            >
              Cerrar ✕
            </button>
            <img src={viewPhoto} alt="Foto" className="w-full rounded-2xl shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
};

export default MotorcycleList;
