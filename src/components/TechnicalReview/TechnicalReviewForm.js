import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bike, ClipboardCheck, Paperclip, Save, X } from 'lucide-react';
import { fetchTechnicalReviewRecordById, createTechnicalReviewRecord, updateTechnicalReviewRecord } from '../../services/technicalReview';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { FormSkeleton } from '../ui/Skeleton';
import DateInput from '../ui/DateInput';
import { formatDate } from '../../utils/format';

const TechnicalReviewForm = () => {
  const [reviewRecord, setReviewRecord] = useState({
    motorcyclePlate: '',
    reviewDate: '',
    nextReviewDate: '',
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
          const record = await fetchTechnicalReviewRecordById(id);
          setReviewRecord({
            motorcyclePlate: record.motorcyclePlate,
            reviewDate: record.reviewDate,
            nextReviewDate: record.nextReviewDate,
            fileName: record.fileName || '',
            fileUrl: record.fileUrl || '',
          });
        }
      } catch (err) {
        Swal.fire('Error', 'No se pudieron cargar los datos.', 'error');
        navigate('/technical-review');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setReviewRecord((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;

    if (f.size > 5 * 1024 * 1024) {
      Swal.fire('Error', 'El archivo no debe superar los 5 MB.', 'error');
      return;
    }

    setFile(f);
    setReviewRecord((prev) => ({ ...prev, fileName: f.name }));
  };

  const handleRemoveFile = () => {
    setFile(null);
    setReviewRecord((prev) => ({ ...prev, fileName: '', fileUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!reviewRecord.motorcyclePlate || !reviewRecord.reviewDate || !reviewRecord.nextReviewDate) {
      Swal.fire('Error', 'Todos los campos son requeridos.', 'error');
      return;
    }

    try {
      setSaving(true);

      if (id) {
        await updateTechnicalReviewRecord(id, {
          motorcyclePlate: reviewRecord.motorcyclePlate,
          reviewDate: reviewRecord.reviewDate,
          nextReviewDate: reviewRecord.nextReviewDate,
          file: file || null,
          removeFile: !reviewRecord.fileUrl && !file,
        });
        Swal.fire('Éxito', 'Revisión técnico-mecánica actualizada.', 'success');
      } else {
        await createTechnicalReviewRecord({
          motorcyclePlate: reviewRecord.motorcyclePlate,
          reviewDate: reviewRecord.reviewDate,
          nextReviewDate: reviewRecord.nextReviewDate,
          file: file || null,
        });
        Swal.fire('Éxito', 'Revisión técnico-mecánica agregada.', 'success');
      }

      navigate('/technical-review');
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
      <button type="button" onClick={() => navigate('/technical-review')} className="back-link">
        <ArrowLeft className="h-4 w-4" />
        Volver al historial
      </button>

      <div className="form-shell">
        <div className="form-head">
          <span className="page-icon page-icon--purple">
            <ClipboardCheck className="h-6 w-6" strokeWidth={1.8} />
          </span>
          <div>
            <h1 className="form-title">{id ? 'Editar revisión técnico-mecánica' : 'Agregar revisión técnico-mecánica'}</h1>
            <p className="form-subtitle">Registra la fecha de la revisión y cuándo toca la próxima inspección.</p>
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
                  value={reviewRecord.motorcyclePlate}
                  onChange={handleChange}
                  className="input input-with-icon"
                  required
                >
                  <option value="" disabled>Selecciona una motocicleta</option>
                  {motorcycles
                    .filter((moto) => !moto.isArchived || moto.plate === reviewRecord.motorcyclePlate)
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
                <label className="field-label" htmlFor="reviewDate">Fecha de revisión</label>
                <DateInput id="reviewDate" name="reviewDate" value={reviewRecord.reviewDate} onChange={handleChange} required />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="nextReviewDate">Próxima revisión</label>
                <DateInput id="nextReviewDate" name="nextReviewDate" value={reviewRecord.nextReviewDate} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={saving} className="btn btn-primary btn--purple">
                <Save className="h-4 w-4" />
                {saving ? 'Guardando...' : id ? 'Actualizar revisión' : 'Agregar revisión'}
              </button>
              <button type="button" onClick={() => navigate('/technical-review')} className="btn btn-secondary">
                Cancelar
              </button>
            </div>
          </form>

          <aside className="form-aside">
            <div>
              <p className="field-label !mb-1">Archivo adjunto</p>
              <p className="field-hint !mt-0">Adjunta el soporte de la revisión o el certificado técnico-mecánico.</p>
            </div>

            <div>
              {reviewRecord.fileName ? (
                <div className="file-card file-card--purple">
                  <div className="file-card-info">
                    <Paperclip className="h-4 w-4 shrink-0" />
                    <span>{reviewRecord.fileName}</span>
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
                  className="upload-box upload-box--purple is-clickable"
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
                <span className="summary-value">{reviewRecord.motorcyclePlate || '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Revisión</span>
                <span className="summary-value">{reviewRecord.reviewDate ? formatDate(reviewRecord.reviewDate) : '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Próxima</span>
                <span className="summary-value">{reviewRecord.nextReviewDate ? formatDate(reviewRecord.nextReviewDate) : '—'}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default TechnicalReviewForm;
