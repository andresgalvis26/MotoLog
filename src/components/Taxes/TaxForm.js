import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bike,
  Building2,
  Landmark,
  MapPinned,
  Paperclip,
  Save,
  X,
} from 'lucide-react';
import {
  createTaxRecord,
  fetchTaxRecordById,
  fetchTaxRecords,
  updateTaxRecord,
} from '../../services/taxes';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { FormSkeleton } from '../ui/Skeleton';
import DateInput from '../ui/DateInput';
import { formatCurrency, formatDate } from '../../utils/format';

const ALLOWED_RECEIPT_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];

const TaxForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState({
    motorcyclePlate: '',
    year: '',
    departmentalTax: '',
    municipalTax: '',
    paymentDate: '',
    fileName: '',
    fileUrl: '',
  });
  const [motorcycles, setMotorcycles] = useState([]);
  const [taxRecords, setTaxRecords] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [motos, taxes] = await Promise.all([
          fetchMotorcycles({ includeArchived: true }),
          fetchTaxRecords(),
        ]);
        setMotorcycles(motos);
        setTaxRecords(taxes);

        if (id) {
          const existing = await fetchTaxRecordById(id);
          setRecord({
            motorcyclePlate: existing.motorcyclePlate,
            year: existing.year != null ? String(existing.year) : '',
            departmentalTax: existing.departmentalTax != null ? String(existing.departmentalTax) : '',
            municipalTax: existing.municipalTax != null ? String(existing.municipalTax) : '',
            paymentDate: existing.paymentDate || '',
            fileName: existing.fileName || '',
            fileUrl: existing.fileUrl || '',
          });
        }
      } catch (err) {
        Swal.fire('Error', err.message || 'No se pudieron cargar los datos.', 'error');
        navigate('/taxes');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const selectableMotorcycles = useMemo(() => (
    motorcycles.filter((moto) => !moto.isArchived || moto.plate === record.motorcyclePlate)
  ), [motorcycles, record.motorcyclePlate]);

  const selectedMoto = motorcycles.find((moto) => moto.plate === record.motorcyclePlate);

  const duplicate = useMemo(() => {
    if (!record.year || !record.motorcyclePlate) return null;
    const numericYear = Number(record.year);
    return taxRecords.find((item) => (
      item.id !== id
      && item.motorcyclePlate === record.motorcyclePlate
      && Number(item.year) === numericYear
    ));
  }, [record.year, record.motorcyclePlate, taxRecords, id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setRecord((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    const extension = selectedFile.name.slice(selectedFile.name.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_RECEIPT_EXTENSIONS.includes(extension)) {
      Swal.fire('Formato no permitido', 'Adjunta un comprobante en PDF, JPG, PNG o WebP.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      Swal.fire('Archivo muy grande', 'El comprobante no debe superar los 10 MB.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFile(selectedFile);
    setRecord((prev) => ({ ...prev, fileName: selectedFile.name }));
  };

  const handleRemoveFile = () => {
    setFile(null);
    setRecord((prev) => ({ ...prev, fileName: '', fileUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const numericYear = Number(record.year);
    const departmentalTax = Number(record.departmentalTax);
    const municipalTax = Number(record.municipalTax);

    if (!record.motorcyclePlate) {
      Swal.fire('Falta la motocicleta', 'Selecciona la moto a la que pertenecen estos impuestos.', 'warning');
      return;
    }
    if (!record.year || !Number.isInteger(numericYear) || numericYear < 1990 || numericYear > 2100) {
      Swal.fire('Año inválido', 'Indica un año entre 1990 y 2100.', 'warning');
      return;
    }
    if (record.departmentalTax === '' || record.municipalTax === '') {
      Swal.fire('Faltan valores', 'Ingresa el impuesto departamental y el impuesto municipal.', 'warning');
      return;
    }
    if (!Number.isFinite(departmentalTax) || !Number.isFinite(municipalTax) || departmentalTax < 0 || municipalTax < 0) {
      Swal.fire('Valores inválidos', 'Los impuestos deben ser valores mayores o iguales a cero.', 'warning');
      return;
    }
    if (duplicate) {
      Swal.fire(
        'Registro duplicado',
        `Ya existe un impuesto para ${record.motorcyclePlate} en el año ${numericYear}. Edita el registro existente desde el historial.`,
        'warning'
      );
      return;
    }

    const payload = {
      motorcyclePlate: record.motorcyclePlate,
      year: numericYear,
      departmentalTax,
      municipalTax,
      paymentDate: record.paymentDate || null,
      file: file || null,
      removeFile: Boolean(id && !record.fileUrl && !file),
    };

    try {
      setSaving(true);
      if (id) {
        await updateTaxRecord(id, payload);
        Swal.fire('Éxito', 'Registro de impuestos actualizado.', 'success');
      } else {
        await createTaxRecord(payload);
        Swal.fire('Éxito', 'Impuestos registrados correctamente.', 'success');
      }
      navigate('/taxes');
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <FormSkeleton />;
  }

  const hasValues = record.departmentalTax !== '' || record.municipalTax !== '';
  const total = (Number(record.departmentalTax) || 0) + (Number(record.municipalTax) || 0);
  const currentYear = new Date().getFullYear();

  return (
    <div className="page">
      <button type="button" onClick={() => navigate('/taxes')} className="back-link">
        <ArrowLeft className="h-4 w-4" />
        Volver a impuestos
      </button>

      <div className="form-shell">
        <div className="form-head">
          <span className="page-icon page-icon--rose">
            <Landmark className="h-6 w-6" strokeWidth={1.8} />
          </span>
          <div>
            <h1 className="form-title">{id ? 'Editar impuestos' : 'Registrar impuestos'}</h1>
            <p className="form-subtitle">Elige el año y la motocicleta, luego registra el valor departamental y municipal.</p>
          </div>
        </div>

        <div className="form-grid">
          <form onSubmit={handleSubmit} className="form-main">
            <div className="field">
              <label className="field-label" htmlFor="year">¿A qué año pertenecen estos impuestos?</label>
              <div className="input-wrap">
                <Landmark className="input-icon" />
                <input
                  type="number"
                  id="year"
                  name="year"
                  min="1990"
                  max="2100"
                  step="1"
                  value={record.year}
                  onChange={handleChange}
                  className="input input-with-icon"
                  placeholder={`Ej. ${currentYear}`}
                  required
                />
              </div>
              <p className="field-hint">Los impuestos se guardan y agrupan por este año.</p>
            </div>

            <fieldset>
              <legend className="field-label">Selecciona la motocicleta</legend>
              {selectableMotorcycles.length > 0 ? (
                <div className="moto-picker" role="radiogroup" aria-label="Motocicletas disponibles">
                  {selectableMotorcycles.map((moto) => {
                    const selected = record.motorcyclePlate === moto.plate;
                    return (
                      <label
                        key={moto.plate}
                        className={`moto-picker-card ${selected ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="motorcyclePlate"
                          value={moto.plate}
                          checked={selected}
                          onChange={handleChange}
                        />
                        <span className="moto-picker-thumb">
                          {moto.photoUrl ? (
                            <img src={moto.photoUrl} alt={`${moto.brand} ${moto.model}`} loading="lazy" decoding="async" />
                          ) : (
                            <Bike className="h-5 w-5" />
                          )}
                        </span>
                        <span className="moto-picker-copy">
                          <span className="moto-picker-plate">{moto.plate}</span>
                          <span className="moto-picker-name">{moto.brand} {moto.model}</span>
                          {moto.isArchived ? <span className="moto-picker-archived">Archivada</span> : null}
                        </span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="tax-pick-hint">
                  <Bike className="h-4 w-4 shrink-0" />
                  <span>
                    No tienes motos activas disponibles.{' '}
                    <Link to="/motorcycles/new" className="font-semibold underline">Registra una moto primero</Link>.
                  </span>
                </div>
              )}
            </fieldset>

            {record.motorcyclePlate ? (
              <div className="tax-fields-panel">
                <div>
                  <p className="tax-fields-title">
                    Impuestos de {selectedMoto?.brand} {selectedMoto?.model} · {record.motorcyclePlate}
                  </p>
                  <p className="tax-fields-subtitle">Valores anuales en pesos colombianos.</p>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="departmentalTax">Impuesto departamental</label>
                    <div className="input-wrap">
                      <MapPinned className="input-icon" />
                      <input
                        type="number"
                        id="departmentalTax"
                        name="departmentalTax"
                        min="0"
                        step="0.01"
                        value={record.departmentalTax}
                        onChange={handleChange}
                        className="input input-with-icon"
                        placeholder="0"
                        required
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="municipalTax">Impuesto municipal</label>
                    <div className="input-wrap">
                      <Building2 className="input-icon" />
                      <input
                        type="number"
                        id="municipalTax"
                        name="municipalTax"
                        min="0"
                        step="0.01"
                        value={record.municipalTax}
                        onChange={handleChange}
                        className="input input-with-icon"
                        placeholder="0"
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="paymentDate">Fecha del pago</label>
                  <DateInput
                    id="paymentDate"
                    name="paymentDate"
                    value={record.paymentDate}
                    onChange={handleChange}
                    placeholder="Opcional · dd/mm/aaaa"
                  />
                  <p className="field-hint">Déjala vacía si todavía no has pagado; puedes completarla después.</p>
                </div>
              </div>
            ) : (
              <div className="tax-pick-hint">
                <Landmark className="h-4 w-4 shrink-0" />
                Selecciona una motocicleta para capturar el impuesto departamental y el municipal.
              </div>
            )}

            {duplicate ? (
              <div className="form-warning" role="alert">
                Ya existe un registro para {record.motorcyclePlate} en {record.year}. Puedes editar ese registro desde el historial.
              </div>
            ) : null}

            <div className="form-actions">
              <button
                type="submit"
                disabled={saving || Boolean(duplicate) || !record.motorcyclePlate}
                className="btn btn-primary btn--rose"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Guardando...' : id ? 'Actualizar impuestos' : 'Guardar impuestos'}
              </button>
              <button type="button" onClick={() => navigate('/taxes')} className="btn btn-secondary">
                Cancelar
              </button>
            </div>
          </form>

          <aside className="form-aside">
            <div>
              <p className="field-label !mb-1">Comprobante de pago</p>
              <p className="field-hint !mt-0">Adjunta el recibo, transferencia o soporte del pago.</p>
            </div>

            <div>
              {record.fileName ? (
                <div className="file-card file-card--rose">
                  <div className="file-card-info">
                    <Paperclip className="h-4 w-4 shrink-0" />
                    <span>{record.fileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="file-card-remove"
                    aria-label="Quitar comprobante"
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
                  className="upload-box upload-box--rose is-clickable"
                >
                  <span className="upload-icon">
                    <Paperclip className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="upload-title">Adjuntar comprobante</p>
                    <p className="upload-hint">PDF, JPG, PNG o WebP · máximo 10 MB</p>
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
              <p className="summary-title">Resumen anual</p>
              <div className="summary-row">
                <span className="summary-label">Año</span>
                <span className="summary-value">{record.year || '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Motocicleta</span>
                <span className="summary-value">
                  {record.motorcyclePlate
                    ? `${selectedMoto?.brand || ''} ${selectedMoto?.model || ''} (${record.motorcyclePlate})`.trim()
                    : '—'}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Departamental</span>
                <span className="summary-value">{record.departmentalTax !== '' ? formatCurrency(record.departmentalTax) : '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Municipal</span>
                <span className="summary-value">{record.municipalTax !== '' ? formatCurrency(record.municipalTax) : '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Total</span>
                <span className="summary-value" style={{ color: 'var(--signal)' }}>
                  {hasValues ? formatCurrency(total) : '—'}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Fecha de pago</span>
                <span className="summary-value">{record.paymentDate ? formatDate(record.paymentDate) : '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Comprobante</span>
                <span className="summary-value">{record.fileName || '—'}</span>
              </div>
            </div>

            <p className="field-hint">
              Solo puede existir un registro de impuestos por motocicleta y año. Si necesitas corregirlo, edita el registro existente.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default TaxForm;
