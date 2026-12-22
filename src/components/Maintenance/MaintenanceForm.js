import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  DollarSign,
  FileText,
  Gauge,
  Paperclip,
  Save,
  Wrench,
  X,
} from 'lucide-react';
import { fetchMaintenanceRecordById, createMaintenanceRecord, updateMaintenanceRecord } from '../../services/maintenance';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { FormSkeleton } from '../ui/Skeleton';
import DateInput from '../ui/DateInput';
import { formatCurrency, formatDate, formatKm } from '../../utils/format';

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
        const motos = await fetchMotorcycles({ includeArchived: true });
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
    setRecord((prev) => ({ ...prev, fileName: f.name }));
  };

  const handleRemoveFile = () => {
    setFile(null);
    setRecord((prev) => ({ ...prev, fileName: '', fileUrl: '' }));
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

  const hasNextControl = Boolean(record.nextMaintenanceMileage || record.nextMaintenanceDate);

  return (
    <div className="page">
      <button type="button" onClick={() => navigate('/maintenance')} className="back-link">
        <ArrowLeft className="h-4 w-4" />
        Volver al historial
      </button>

      <div className="form-shell">
        <div className="form-head">
          <span className="page-icon page-icon--orange">
            <Wrench className="h-6 w-6" strokeWidth={1.8} />
          </span>
          <div>
            <h1 className="form-title">{id ? 'Editar mantenimiento' : 'Agregar mantenimiento'}</h1>
            <p className="form-subtitle">Documenta el servicio, kilometraje, costo y el próximo control de la moto.</p>
          </div>
        </div>

        <div className="form-grid">
          <form onSubmit={handleSubmit} className="form-main">
            <div className="field">
              <label className="field-label" htmlFor="motorcyclePlate">Motocicleta</label>
              <div className="input-wrap">
                <Bike className="input-icon" />
                <select
                  id="motorcyclePlate"
                  name="motorcyclePlate"
                  value={record.motorcyclePlate}
                  onChange={handleChange}
                  className="input input-with-icon"
                  required
                >
                  <option value="" disabled>Selecciona una motocicleta</option>
                  {motorcycles
                    .filter((moto) => !moto.isArchived || moto.plate === record.motorcyclePlate)
                    .map((moto) => (
                      <option key={moto.plate} value={moto.plate}>
                        {moto.plate} · {moto.brand} {moto.model}{moto.isArchived ? ' (archivada)' : ''}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="maintenanceType">Tipo de mantenimiento</label>
              <div className="input-wrap">
                <Wrench className="input-icon" />
                <select
                  id="maintenanceType"
                  name="maintenanceType"
                  value={record.maintenanceType}
                  onChange={handleChange}
                  className="input input-with-icon"
                  required
                >
                  <option value="" disabled>Selecciona un tipo</option>
                  {MAINTENANCE_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="description">Descripción</label>
              <div className="input-wrap">
                <FileText className="input-icon input-icon--top" />
                <textarea
                  id="description"
                  name="description"
                  value={record.description}
                  onChange={handleChange}
                  rows="3"
                  className="input input-with-icon"
                  placeholder="Repuestos usados, observaciones del taller..."
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label className="field-label" htmlFor="maintenanceDate">Fecha de mantenimiento</label>
                <DateInput id="maintenanceDate" name="maintenanceDate" value={record.maintenanceDate} onChange={handleChange} required />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="cost">Costo</label>
                <div className="input-wrap">
                  <DollarSign className="input-icon" />
                  <input
                    type="number"
                    id="cost"
                    name="cost"
                    value={record.cost}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className="input input-with-icon"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label className="field-label" htmlFor="mileage">Kilometraje</label>
                <div className="input-wrap">
                  <Gauge className="input-icon" />
                  <input
                    type="number"
                    id="mileage"
                    name="mileage"
                    value={record.mileage}
                    onChange={handleChange}
                    min="0"
                    className="input input-with-icon"
                    placeholder="12500"
                  />
                </div>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="nextMaintenanceMileage">Próximo control (km)</label>
                <div className="input-wrap">
                  <Gauge className="input-icon" />
                  <input
                    type="number"
                    id="nextMaintenanceMileage"
                    name="nextMaintenanceMileage"
                    value={record.nextMaintenanceMileage}
                    onChange={handleChange}
                    min="0"
                    className="input input-with-icon"
                    placeholder="13000"
                  />
                </div>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="nextMaintenanceDate">Próximo control (fecha)</label>
              <DateInput
                id="nextMaintenanceDate"
                name="nextMaintenanceDate"
                value={record.nextMaintenanceDate}
                onChange={handleChange}
                placeholder="dd/mm/aaaa"
              />
              <p className="field-hint">Opcional. La fecha o el kilometraje próximo indican cuándo repetir el servicio (lo que se cumpla primero).</p>
            </div>

            <label className={`checkbox-card ${hasNextControl ? 'is-active' : 'is-disabled'}`}>
              <input
                type="checkbox"
                name="nextMaintenanceCompleted"
                checked={record.nextMaintenanceCompleted}
                onChange={handleChange}
                disabled={!hasNextControl}
              />
              <span>
                <span className="checkbox-title">Control realizado</span>
                <span className="checkbox-help">Márcalo cuando ya atendiste ese próximo control programado.</span>
              </span>
            </label>

            <div className="form-actions">
              <button type="submit" disabled={saving} className="btn btn-primary btn--orange">
                <Save className="h-4 w-4" />
                {saving ? 'Guardando...' : id ? 'Actualizar mantenimiento' : 'Agregar mantenimiento'}
              </button>
              <button type="button" onClick={() => navigate('/maintenance')} className="btn btn-secondary">
                Cancelar
              </button>
            </div>
          </form>

          <aside className="form-aside">
            <div>
              <p className="field-label !mb-1">Archivo adjunto</p>
              <p className="field-hint !mt-0">Guarda factura, orden de trabajo o evidencia del servicio.</p>
            </div>

            <div>
              {record.fileName ? (
                <div className="file-card file-card--orange">
                  <div className="file-card-info">
                    <Paperclip className="h-4 w-4 shrink-0" />
                    <span>{record.fileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="file-card-remove"
                    aria-label="Quitar archivo adjunto"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className="upload-box upload-box--orange is-clickable"
                >
                  <span className="upload-icon">
                    <Paperclip className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="upload-title">Adjuntar archivo</p>
                    <p className="upload-hint">PDF o imagen · máximo 5 MB</p>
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

            <div className="summary-card">
              <p className="summary-title">Resumen rápido</p>
              <div className="summary-row">
                <span className="summary-label">Motocicleta</span>
                <span className="summary-value">{record.motorcyclePlate || '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Tipo</span>
                <span className="summary-value">{record.maintenanceType || '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Fecha</span>
                <span className="summary-value">{record.maintenanceDate ? formatDate(record.maintenanceDate) : '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Kilometraje</span>
                <span className="summary-value">{record.mileage !== '' ? formatKm(record.mileage) : '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Próximo control</span>
                <span className="summary-value">
                  {hasNextControl
                    ? [
                      record.nextMaintenanceMileage !== '' ? formatKm(record.nextMaintenanceMileage) : null,
                      record.nextMaintenanceDate ? formatDate(record.nextMaintenanceDate) : null,
                    ].filter(Boolean).join(' · ')
                    : 'Sin programar'}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Estado</span>
                <span className="summary-value">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className={`h-4 w-4 ${record.nextMaintenanceCompleted ? 'text-[var(--signal)]' : 'text-[rgba(238,244,239,.45)]'}`} />
                    {hasNextControl ? (record.nextMaintenanceCompleted ? 'Realizado' : 'Pendiente') : 'Sin programar'}
                  </span>
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Costo</span>
                <span className="summary-value">{record.cost !== '' ? formatCurrency(record.cost) : '—'}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceForm;
