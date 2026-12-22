import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bike, Camera, CreditCard, Palette, Save, X } from 'lucide-react';
import { fetchMotorcycleByPlate, createMotorcycle, updateMotorcycle } from '../../services/motorcycles';
import Swal from 'sweetalert2';
import { FormSkeleton } from '../ui/Skeleton';

const MotorcycleForm = () => {
  const [motorcycle, setMotorcycle] = useState({
    brand: '',
    model: '',
    color: '',
    plate: '',
    photoUrl: '',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { plate } = useParams();

  useEffect(() => {
    if (plate) {
      const loadMotorcycle = async () => {
        try {
          setLoading(true);
          const data = await fetchMotorcycleByPlate(plate);
          if (data.isArchived) {
            Swal.fire('Moto archivada', 'Reactívala desde Mis motos para editar sus datos.', 'info');
            navigate('/motorcycles');
            return;
          }
          setMotorcycle({
            brand: data.brand,
            model: data.model,
            color: data.color || '',
            plate: data.plate,
            photoUrl: data.photoUrl || '',
          });
        } catch (err) {
          Swal.fire('Error', 'No se pudo cargar la motocicleta.', 'error');
          navigate('/motorcycles');
        } finally {
          setLoading(false);
        }
      };
      loadMotorcycle();
    }
  }, [plate, navigate]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMotorcycle((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      Swal.fire('Error', 'Solo se permiten imágenes.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire('Error', 'La imagen no debe superar los 5 MB.', 'error');
      return;
    }

    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setMotorcycle((prev) => ({ ...prev, photoUrl: '' }));
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!motorcycle.brand || !motorcycle.model || !motorcycle.plate) {
      Swal.fire('Error', 'Marca, modelo y placa son requeridos.', 'error');
      return;
    }

    try {
      setSaving(true);

      if (plate) {
        await updateMotorcycle(plate, {
          brand: motorcycle.brand,
          model: motorcycle.model,
          color: motorcycle.color || null,
          photoFile: photoFile || null,
          removePhoto: !motorcycle.photoUrl && !photoFile,
        });
        Swal.fire('Éxito', 'Motocicleta actualizada.', 'success');
      } else {
        await createMotorcycle({
          plate: motorcycle.plate.toUpperCase(),
          brand: motorcycle.brand,
          model: motorcycle.model,
          color: motorcycle.color || null,
          photoFile: photoFile || null,
        });
        Swal.fire('Éxito', 'Motocicleta agregada.', 'success');
      }

      navigate('/motorcycles');
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const displayPhoto = photoPreview || motorcycle.photoUrl;

  if (loading) {
    return <FormSkeleton />;
  }

  return (
    <div className="page">
      <button type="button" onClick={() => navigate('/motorcycles')} className="back-link">
        <ArrowLeft className="h-4 w-4" />
        Volver a mis motos
      </button>

      <div className="form-shell">
        <div className="form-head">
          <span className="page-icon page-icon--blue">
            <Bike className="h-6 w-6" strokeWidth={1.8} />
          </span>
          <div>
            <h1 className="form-title">{plate ? 'Editar moto' : 'Agregar nueva moto'}</h1>
            <p className="form-subtitle">Guarda la identidad de la moto y una foto para reconocerla al instante.</p>
          </div>
        </div>

        <div className="form-grid">
          <form onSubmit={handleSubmit} className="form-main">
            <div className="form-grid-2">
              <div className="field">
                <label className="field-label" htmlFor="brand">Marca</label>
                <div className="input-wrap">
                  <Bike className="input-icon" />
                  <input
                    type="text"
                    id="brand"
                    name="brand"
                    value={motorcycle.brand}
                    onChange={handleChange}
                    className="input input-with-icon"
                    placeholder="Yamaha, Honda, Suzuki..."
                    required
                  />
                </div>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="model">Modelo</label>
                <div className="input-wrap">
                  <Bike className="input-icon" />
                  <input
                    type="text"
                    id="model"
                    name="model"
                    value={motorcycle.model}
                    onChange={handleChange}
                    className="input input-with-icon"
                    placeholder="MT-07, CB650R..."
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label className="field-label" htmlFor="color">Color</label>
                <div className="input-wrap">
                  <Palette className="input-icon" />
                  <input
                    type="text"
                    id="color"
                    name="color"
                    value={motorcycle.color}
                    onChange={handleChange}
                    className="input input-with-icon"
                    placeholder="Azul noche"
                  />
                </div>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="plate">Placa</label>
                <div className="input-wrap">
                  <CreditCard className="input-icon" />
                  <input
                    type="text"
                    id="plate"
                    name="plate"
                    value={motorcycle.plate}
                    onChange={handleChange}
                    className="input input-with-icon uppercase tracking-wider"
                    placeholder="ABC12D"
                    required
                    disabled={!!plate}
                  />
                </div>
                <p className="field-hint">La placa identifica la moto y no se puede cambiar después de crearla.</p>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary btn--blue"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Guardando...' : plate ? 'Actualizar moto' : 'Agregar moto'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/motorcycles')}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </form>

          <aside className="form-aside">
            <div>
              <p className="field-label !mb-1">Foto de la moto</p>
              <p className="field-hint !mt-0">Una imagen ayuda a distinguirla dentro de tu garaje.</p>
            </div>

            {displayPhoto ? (
              <div className="space-y-3">
                <div className="preview-image-wrap">
                  <img src={displayPhoto} alt="Vista previa de la motocicleta" className="max-h-64 object-cover" />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-secondary btn-sm flex-1"
                  >
                    <Camera className="h-4 w-4" />
                    Cambiar foto
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="btn btn-danger btn-sm"
                    aria-label="Quitar foto"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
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
                className="upload-box upload-box--blue is-clickable"
              >
                <span className="upload-icon">
                  <Camera className="h-5 w-5" />
                </span>
                <div>
                  <p className="upload-title">Agregar una foto</p>
                  <p className="upload-hint">JPG, PNG o WEBP · máximo 5 MB</p>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="summary-card">
              <p className="summary-title">Vista rápida</p>
              <div className="summary-row">
                <span className="summary-label">Marca / Modelo</span>
                <span className="summary-value">{motorcycle.brand || '—'} {motorcycle.model || ''}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Placa</span>
                <span className="summary-value uppercase tracking-wider">{motorcycle.plate || '—'}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Color</span>
                <span className="summary-value">{motorcycle.color || 'Sin definir'}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default MotorcycleForm;
