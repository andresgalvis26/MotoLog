import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Wrench, Bike, Gauge, DollarSign, FileText, ArrowLeft, Save, Paperclip, X, CheckCircle2 } from 'lucide-react';
import { fetchMaintenanceRecordById, createMaintenanceRecord, updateMaintenanceRecord } from '../../services/maintenance';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { FormSkeleton } from '../ui/Skeleton';
import DateInput from '../ui/DateInput';

const MAINTENANCE_TYPES = [
  'Cambio de Aceite',
  'Cambio de Llantas',
  'Revisión de Frenos',
  'Cadena y Kit de Arrastre',
  'Batería',
  'Filtros (Aceite/Aire)',
  'Líquido de Frenos',
  'Bujías',
  'Alineación y Balanceo',
  'Suspensión',
  'Embrague',
  'Revisión General / Control Periódico',
  'Otro',
];

const MaintenanceForm = () => {
  const [record, setRecord] = useState({
    motorcyclePlate: '',
    maintenanceType: '',
    description: '',
    mileage: '',
    maintenanceDate: '',
    nextMaintenanceMileage: '',
    nextMaintenanceDate: '',
    nextMaintenanceCompleted: false,
    cost: '',
    fileName: '',
    fileUrl: '',
  });
  const [file, setFile] = useState(null);
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const motos = await fetchMotorcycles();
        setMotorcycles(motos);

        if (id) {
          const existing = await fetchMaintenanceRecordById(id);
          setRecord({
            motorcyclePlate: existing.motorcyclePlate,
            maintenanceType: existing.maintenanceType,
            description: existing.description || '',
            mileage: existing.mileage != null ? existing.mileage.toString() : '',
            maintenanceDate: existing.maintenanceDate,
            nextMaintenanceMileage: existing.nextMaintenanceMileage != null ? existing.nextMaintenanceMileage.toString() : '',
            nextMaintenanceDate: existing.nextMaintenanceDate || '',
            nextMaintenanceCompleted: Boolean(existing.nextMaintenanceCompleted),
            cost: existing.cost != null ? existing.cost.toString() : '',
            fileName: existing.fileName || '',
            fileUrl: existing.fileUrl || '',
          });
        }
      } catch (err) {
        Swal.fire('Error', 'No se pudieron cargar los datos.', 'error');
        navigate('/maintenance');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setRecord((prev) => {
      if (type === 'checkbox') {
        return { ...prev, [name]: checked };
      }

      if (name === 'nextMaintenanceMileage') {
        return {
          ...prev,
          [name]: value,
          nextMaintenanceCompleted: value || prev.nextMaintenanceDate ? prev.nextMaintenanceCompleted : false,
        };
      }

      if (name === 'nextMaintenanceDate') {
        return {
          ...prev,
          [name]: value,
          nextMaintenanceCompleted: value || prev.nextMaintenanceMileage ? prev.nextMaintenanceCompleted : false,
        };
      }

      return { ...prev, [name]: value };
    });
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;

    if (f.size > 5 * 1024 * 1024) {
      Swal.fire('Error', 'El archivo no debe superar los 5 MB.', 'error');
      return;
    }

    setFile(f);
    setRecord(prev => ({ ...prev, fileName: f.name }));
  };

  const handleRemoveFile = () => {
    setFile(null);
    setRecord(prev => ({ ...prev, fileName: '', fileUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!record.motorcyclePlate || !record.maintenanceType || !record.maintenanceDate) {
      Swal.fire('Error', 'Motocicleta, tipo de mantenimiento y fecha son requeridos.', 'error');
      return;
    }

    try {
      setSaving(true);

      const hasNextControl = Boolean(record.nextMaintenanceMileage || record.nextMaintenanceDate);

      const payload = {
        motorcyclePlate: record.motorcyclePlate,
        maintenanceType: record.maintenanceType,
        description: record.description || null,
        mileage: record.mileage !== '' ? parseInt(record.mileage, 10) : null,
        maintenanceDate: record.maintenanceDate,
        nextMaintenanceMileage: record.nextMaintenanceMileage !== '' ? parseInt(record.nextMaintenanceMileage, 10) : null,
        nextMaintenanceDate: record.nextMaintenanceDate || null,
        nextMaintenanceCompleted: hasNextControl && record.nextMaintenanceCompleted,
        cost: record.cost !== '' ? parseFloat(record.cost) : null,
        file: file || null,
        removeFile: !record.fileUrl && !file,
      };

      if (id) {
        await updateMaintenanceRecord(id, payload);
        Swal.fire('Éxito', 'Registro de mantenimiento actualizado.', 'success');
      } else {
        delete payload.removeFile;
        await createMaintenanceRecord(payload);
        Swal.fire('Éxito', 'Registro de mantenimiento agregado.', 'success');
      }

      navigate('/maintenance');
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <FormSkeleton />;
  }

  return (
    <div className="module-page max-w-6xl mx-auto">
      <button
        onClick={() => navigate('/maintenance')}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al historial
      </button>

      <div className="module-form-shell">
        <div className="h-2 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-400" />
        <div className="grid gap-0 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="p-6 md:p-8">
            <div className="mb-8 flex items-start gap-4">
              <div className="rounded-2xl bg-orange-50 p-3 text-orange-600 shadow-sm">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{id ? 'Editar Mantenimiento' : 'Agregar Nuevo Mantenimiento'}</h2>
                <p className="mt-1 text-sm text-slate-500">Documenta servicio realizado, kilometraje, costo y próximo control.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="module-label" htmlFor="motorcyclePlate">
                Motocicleta
              </label>
              <div className="relative">
                <Bike className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  id="motorcyclePlate"
                  name="motorcyclePlate"
                  value={record.motorcyclePlate}
                  onChange={handleChange}
                  className="module-input-with-icon appearance-none"
                  required
                >
                  <option value="" disabled>Selecciona una motocicleta</option>
                  {motorcycles.map(moto => (
                    <option key={moto.plate} value={moto.plate}>{moto.plate} ({moto.brand} {moto.model})</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="module-label" htmlFor="maintenanceType">
                Tipo de Mantenimiento
              </label>
              <div className="relative">
                <Wrench className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  id="maintenanceType"
                  name="maintenanceType"
                  value={record.maintenanceType}
                  onChange={handleChange}
                  className="module-input-with-icon appearance-none"
                  required
                >
                  <option value="" disabled>Selecciona un tipo</option>
                  {MAINTENANCE_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="module-label" htmlFor="description">
                Descripción
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <textarea
                  id="description"
                  name="description"
                  value={record.description}
                  onChange={handleChange}
                  rows="3"
                  className="module-textarea pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="module-label" htmlFor="mileage">
                  Kilometraje (km)
                </label>
                <div className="relative">
                  <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    id="mileage"
                    name="mileage"
                    value={record.mileage}
                    onChange={handleChange}
                    className="module-input-with-icon"
                  />
                </div>
              </div>
              <div>
                <label className="module-label" htmlFor="nextMaintenanceMileage">
                  Próximo control (km)
                </label>
                <div className="relative">
                  <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    id="nextMaintenanceMileage"
                    name="nextMaintenanceMileage"
                    value={record.nextMaintenanceMileage}
                    onChange={handleChange}
                    className="module-input-with-icon"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="module-label" htmlFor="nextMaintenanceDate">
                Próximo control (fecha)
              </label>
              <DateInput id="nextMaintenanceDate" name="nextMaintenanceDate" value={record.nextMaintenanceDate} onChange={handleChange} placeholder="dd/mm/aaaa" />
              <p className="mt-1 text-xs text-slate-400">Opcional. La fecha o el kilometraje próximo indican cuándo repetir el servicio (lo que se cumpla primero).</p>
            </div>

            <label className={`flex items-start gap-3 rounded-2xl border px-4 py-3 transition-colors ${(record.nextMaintenanceMileage || record.nextMaintenanceDate) ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50 opacity-70'}`}>
              <input
                type="checkbox"
                name="nextMaintenanceCompleted"
                checked={record.nextMaintenanceCompleted}
                onChange={handleChange}
                disabled={!record.nextMaintenanceMileage && !record.nextMaintenanceDate}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-700">Control realizado</span>
                <span className="mt-1 block text-xs text-slate-500">Márcalo cuando ya atendiste ese próximo control programado.</span>
              </span>
            </label>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="module-label" htmlFor="maintenanceDate">
                  Fecha de Mantenimiento
                </label>
                <DateInput id="maintenanceDate" name="maintenanceDate" value={record.maintenanceDate} onChange={handleChange} required />
              </div>
              <div>
                <label className="module-label" htmlFor="cost">
                Costo ($)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="number" id="cost" name="cost" value={record.cost} onChange={handleChange} step="0.01" className="module-input-with-icon" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="module-action-primary flex-1 bg-orange-600 hover:bg-orange-700 disabled:translate-y-0 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Guardando...' : id ? 'Actualizar Mantenimiento' : 'Agregar Mantenimiento'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/maintenance')}
                className="flex-1 rounded-2xl bg-slate-100 px-5 py-3 font-semibold text-slate-700 transition-colors hover:bg-slate-200"
              >
                Cancelar
              </button>
            </div>
            </form>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 p-6 md:p-8 lg:border-l lg:border-t-0">
            <p className="text-sm font-semibold text-slate-800">Archivo adjunto</p>
            <p className="mt-1 text-sm text-slate-500">Guarda factura, orden de trabajo o evidencia del servicio realizado.</p>

            <div className="mt-5">
              <label className="module-label">
                Archivo Adjunto
              </label>
              {record.fileName ? (
                <div className="rounded-[24px] border border-orange-200 bg-orange-50 p-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Paperclip className="w-4 h-4 text-orange-600 shrink-0" />
                    <span className="text-sm text-orange-800 truncate">{record.fileName}</span>
                  </div>
                  <button type="button" onClick={handleRemoveFile} className="mt-3 rounded-xl bg-white px-3 py-2 text-sm font-medium text-orange-700 transition-colors hover:bg-orange-100">
                    <X className="w-4 h-4 text-orange-600" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="module-upload module-upload-active flex-col justify-center rounded-[24px] border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 text-center"
                >
                  <div className="rounded-full bg-white p-4 text-orange-600 shadow-sm">
                    <Paperclip className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700">Haz clic para adjuntar un archivo</p>
                    <p className="text-xs text-slate-500">PDF o imagen, hasta 5 MB.</p>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="mt-6 rounded-[24px] bg-slate-900 p-5 text-white">
              <p className="text-sm font-semibold">Resumen rápido</p>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Motocicleta</span>
                  <span className="font-semibold text-white">{record.motorcyclePlate || '-'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Tipo</span>
                  <span className="font-semibold text-white">{record.maintenanceType || '-'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Fecha</span>
                  <span className="font-semibold text-white">{record.maintenanceDate || '-'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Próximo control</span>
                  <span className="font-semibold text-white">
                    {record.nextMaintenanceMileage || record.nextMaintenanceDate
                      ? [record.nextMaintenanceMileage ? `${record.nextMaintenanceMileage} km` : null, record.nextMaintenanceDate || null].filter(Boolean).join(' / ')
                      : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Estado</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <CheckCircle2 className={`h-4 w-4 ${record.nextMaintenanceCompleted ? 'text-emerald-400' : 'text-slate-500'}`} />
                    {record.nextMaintenanceMileage || record.nextMaintenanceDate ? (record.nextMaintenanceCompleted ? 'Realizado' : 'Pendiente') : 'Sin programar'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Costo</span>
                  <span className="font-semibold text-white">{record.cost || '-'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceForm;
