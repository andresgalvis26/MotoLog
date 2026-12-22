import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bike, Paperclip, Save, ShieldCheck, X } from 'lucide-react';
import { fetchSoatRecordById, createSoatRecord, updateSoatRecord } from '../../services/soat';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { FormSkeleton } from '../ui/Skeleton';
import DateInput from '../ui/DateInput';
import { formatDate } from '../../utils/format';

const SOATForm = () => {
  const [soatRecord, setSoatRecord] = useState({
    motorcyclePlate: '',
    issueDate: '',
    expiryDate: '',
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
          const record = await fetchSoatRecordById(id);
          setSoatRecord({
            motorcyclePlate: record.motorcyclePlate,
            issueDate: record.issueDate,
            expiryDate: record.expiryDate,
            fileName: record.fileName || '',
            fileUrl: record.fileUrl || '',
          });
        }
      } catch (err) {
        Swal.fire('Error', 'No se pudieron cargar los datos.', 'error');
        navigate('/soat');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSoatRecord((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;

    if (f.size > 5 * 1024 * 1024) {
      Swal.fire('Error', 'El archivo no debe superar los 5 MB.', 'error');
      return;
    }

    setFile(f);
    setSoatRecord((prev) => ({ ...prev, fileName: f.name }));
  };

  const handleRemoveFile = () => {
    setFile(null);
    setSoatRecord((prev) => ({ ...prev, fileName: '', fileUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!soatRecord.motorcyclePlate || !soatRecord.issueDate || !soatRecord.expiryDate) {
      Swal.fire('Error', 'Todos los campos son requeridos.', 'error');
      return;
    }

    try {
      setSaving(true);

      if (id) {
        await updateSoatRecord(id, {
          motorcyclePlate: soatRecord.motorcyclePlate,
          issueDate: soatRecord.issueDate,
          expiryDate: soatRecord.expiryDate,
          file: file || null,
          removeFile: !soatRecord.fileUrl && !file,
        });
        Swal.fire('Éxito', 'Registro SOAT actualizado.', 'success');
      } else {
        await createSoatRecord({
          motorcyclePlate: soatRecord.motorcyclePlate,
          issueDate: soatRecord.issueDate,
          expiryDate: soatRecord.expiryDate,
          file: file || null,
        });
        Swal.fire('Éxito', 'Registro SOAT agregado.', 'success');
      }

      navigate('/soat');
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
    <div className="page">
      <button type="button" onClick={() => navigate('/soat')} className="back-link">
        <ArrowLeft className="h-4 w-4" />
        Volver al historial SOAT
      </button>

      <div className="form-shell">
        <div className="form-head">
          <span className="page-icon page-icon--green">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
          </span>
          <div>
            <h1 className="form-title">{id ? 'Editar registro SOAT' : 'Agregar nuevo SOAT'}</h1>
            <p className="form-subtitle">Registra la emisión, el vencimiento y la póliza escaneada de la moto.</p>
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
                  value={soatRecord.motorcyclePlate}
                  onChange={handleChange}
                  className="input input-with-icon"
                  required
                >
                  <option value="" disabled>Selecciona una motocicleta</option>
                  {motorcycles
                    .filter((moto) => !moto.isArchived || moto.plate === soatRecord.motorcyclePlate)
                    .map((moto) => (
                      <option key={moto.plate} value={moto.plate}>
                        {moto.plate} · {moto.brand} {moto.model}{moto.isArchived ? ' (archivada)' : ''}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label className="field-label" htmlFor="issueDate">Fecha de emisión</label>
                <DateInput id="issueDate" name="issueDate" value={soatRecord.issueDate} onChange={handleChange} required />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="expiryDate">Fecha de vencimiento</label>
                <DateInput id="expiryDate" name="expiryDate" value={soatRecord.expiryDate} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={saving} className="btn btn-primary btn--green">
                <Save className="h-4 w-4" />
                {saving ? 'Guardando...' : id ? 'Actualizar SOAT' : 'Agregar SOAT'}
              </button>
              <button type="button" onClick={() => navigate('/soat')} className="btn btn-secondary">
                Cancelar
              </button>
            </div>
          </form>

          <aside className="form-aside">
            <div>
              <p className="field-label !mb-1">Archivo adjunto</p>
              <p className="field-hint !mt-0">Guarda la póliza escaneada o un PDF de soporte.</p>
            </div>

            <div>
              {soatRecord.fileName ? (
                <div className="file-card file-card--green">
                  <div className="file-card-info">
                    <Paperclip className="h-4 w-4 shrink-0" />
                    <span>{soatRecord.fileName}</span>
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
                  className="upload-box upload-box--green is-clickable"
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
              <p className="summary-title">Vista rápida</p>
              <div className="summary-row">
                <span className="summary-label">Motocicleta</span>
                <span className="summary-value">{soatRecord.motorcyclePlate || '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Emisión</span>
                <span className="summary-value">{soatRecord.issueDate ? formatDate(soatRecord.issueDate) : '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Vencimiento</span>
                <span className="summary-value">{soatRecord.expiryDate ? formatDate(soatRecord.expiryDate) : '—'}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default SOATForm;
