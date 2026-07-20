import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ClipboardCheck, Bike, Calendar, ArrowLeft, Save, Paperclip, X } from 'lucide-react';
import { fetchTechnicalReviewRecordById, createTechnicalReviewRecord, updateTechnicalReviewRecord } from '../../services/technicalReview';
import { fetchMotorcycles } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { FormSkeleton } from '../ui/Skeleton';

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
        const motos = await fetchMotorcycles();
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
    setReviewRecord(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;

    if (f.size > 5 * 1024 * 1024) {
      Swal.fire('Error', 'El archivo no debe superar los 5 MB.', 'error');
      return;
    }

    setFile(f);
    setReviewRecord(prev => ({ ...prev, fileName: f.name }));
  };

  const handleRemoveFile = () => {
    setFile(null);
    setReviewRecord(prev => ({ ...prev, fileName: '', fileUrl: '' }));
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
    <div className="module-page max-w-5xl mx-auto">
      <button
        onClick={() => navigate('/technical-review')}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al historial
      </button>

      <div className="module-form-shell">
        <div className="h-2 bg-gradient-to-r from-purple-600 via-fuchsia-500 to-purple-400" />
        <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="p-6 md:p-8">
            <div className="mb-8 flex items-start gap-4">
              <div className="rounded-2xl bg-purple-50 p-3 text-purple-600 shadow-sm">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{id ? 'Editar Revisión Técnico-Mecánica' : 'Agregar Nueva Revisión Técnico-Mecánica'}</h2>
                <p className="mt-1 text-sm text-slate-500">Mantén el control de la revisión actual y la próxima fecha obligatoria.</p>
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
                  value={reviewRecord.motorcyclePlate}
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

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="module-label" htmlFor="reviewDate">
                  Fecha de Revisión
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="date" id="reviewDate" name="reviewDate" value={reviewRecord.reviewDate} onChange={handleChange} className="module-input-with-icon" required />
                </div>
              </div>
              <div>
                <label className="module-label" htmlFor="nextReviewDate">
                Próxima Revisión
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="date" id="nextReviewDate" name="nextReviewDate" value={reviewRecord.nextReviewDate} onChange={handleChange} className="module-input-with-icon" required />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="module-action-primary flex-1 bg-purple-600 hover:bg-purple-700 disabled:translate-y-0 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Guardando...' : id ? 'Actualizar Revisión' : 'Agregar Revisión'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/technical-review')}
                className="flex-1 rounded-2xl bg-slate-100 px-5 py-3 font-semibold text-slate-700 transition-colors hover:bg-slate-200"
              >
                Cancelar
              </button>
            </div>
            </form>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 p-6 md:p-8 lg:border-l lg:border-t-0">
            <p className="text-sm font-semibold text-slate-800">Archivo adjunto</p>
            <p className="mt-1 text-sm text-slate-500">Adjunta el soporte de la revisión o el certificado técnico-mecánico.</p>

            <div className="mt-5">
              <label className="module-label">
                Archivo Adjunto
              </label>
              {reviewRecord.fileName ? (
                <div className="rounded-[24px] border border-purple-200 bg-purple-50 p-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Paperclip className="w-4 h-4 text-purple-600 shrink-0" />
                    <span className="text-sm text-purple-800 truncate">{reviewRecord.fileName}</span>
                  </div>
                  <button type="button" onClick={handleRemoveFile} className="mt-3 rounded-xl bg-white px-3 py-2 text-sm font-medium text-purple-700 transition-colors hover:bg-purple-100">
                    <X className="w-4 h-4 text-purple-600" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="module-upload module-upload-active flex-col justify-center rounded-[24px] border-purple-200 bg-gradient-to-br from-purple-50 to-fuchsia-50 text-center"
                >
                  <div className="rounded-full bg-white p-4 text-purple-600 shadow-sm">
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
              <p className="text-sm font-semibold">Vista rápida</p>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Motocicleta</span>
                  <span className="font-semibold text-white">{reviewRecord.motorcyclePlate || '-'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Revisión</span>
                  <span className="font-semibold text-white">{reviewRecord.reviewDate || '-'}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Próxima</span>
                  <span className="font-semibold text-white">{reviewRecord.nextReviewDate || '-'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechnicalReviewForm;
