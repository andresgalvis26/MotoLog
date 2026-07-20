import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bike, Palette, CreditCard, ArrowLeft, Save, Camera, X } from 'lucide-react';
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
    setMotorcycle(prev => ({ ...prev, [name]: value }));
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
    setMotorcycle(prev => ({ ...prev, photoUrl: '' }));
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
    <div className="module-page max-w-5xl mx-auto">
      <button
        onClick={() => navigate('/motorcycles')}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a mis motos
      </button>

      <div className="module-form-shell">
        <div className="h-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-400" />
        <div className="grid gap-0 lg:grid-cols-[1.35fr_0.85fr]">
          <div className="p-6 md:p-8">
            <div className="mb-8 flex items-start gap-4">
              <div className="rounded-2xl bg-blue-50 p-3 text-blue-600 shadow-sm">
                <Bike className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  {plate ? 'Editar Motocicleta' : 'Agregar Nueva Motocicleta'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Guarda la información principal de la moto y una foto para identificarla rápidamente.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="module-label" htmlFor="brand">
                  Marca
                </label>
                <div className="relative">
                  <Bike className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    id="brand"
                    name="brand"
                    value={motorcycle.brand}
                    onChange={handleChange}
                    className="module-input-with-icon"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="module-label" htmlFor="model">
                  Modelo
                </label>
                <div className="relative">
                  <Bike className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    id="model"
                    name="model"
                    value={motorcycle.model}
                    onChange={handleChange}
                    className="module-input-with-icon"
                    required
                  />
                </div>
              </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="module-label" htmlFor="color">
                Color
                  </label>
                  <div className="relative">
                    <Palette className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      id="color"
                      name="color"
                      value={motorcycle.color}
                      onChange={handleChange}
                      className="module-input-with-icon"
                    />
                  </div>
                </div>
                <div>
                  <label className="module-label" htmlFor="plate">
                Placa
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      id="plate"
                      name="plate"
                      value={motorcycle.plate}
                      onChange={handleChange}
                      className="module-input-with-icon uppercase"
                      required
                      disabled={!!plate}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="module-action-primary flex-1 bg-blue-600 hover:bg-blue-700 disabled:translate-y-0 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Guardando...' : plate ? 'Actualizar Motocicleta' : 'Agregar Motocicleta'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/motorcycles')}
                  className="flex-1 rounded-2xl bg-slate-100 px-5 py-3 font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 p-6 md:p-8 lg:border-l lg:border-t-0">
            <div className="mb-5">
              <p className="text-sm font-semibold text-slate-800">Foto de la motocicleta</p>
              <p className="mt-1 text-sm text-slate-500">Una imagen te ayuda a distinguirla al instante dentro de la flota.</p>
            </div>

            {displayPhoto ? (
              <div className="relative overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm">
                <img
                  src={displayPhoto}
                  alt="Vista previa"
                  className="h-72 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="absolute right-3 top-3 rounded-xl bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="module-upload module-upload-active flex-col justify-center rounded-[24px] border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50 text-center"
              >
                <div className="rounded-full bg-white p-4 text-blue-600 shadow-sm">
                  <Camera className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Haz clic para agregar una foto</p>
                  <p className="mt-1 text-xs text-slate-500">JPG, PNG o WEBP. Tamaño máximo: 5 MB.</p>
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

            <div className="mt-5 rounded-[24px] bg-slate-900 p-5 text-white">
              <p className="text-sm font-semibold">Vista rápida</p>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Marca / Modelo</span>
                  <span className="font-semibold text-white">{motorcycle.brand || '-'} {motorcycle.model || ''}</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <span>Placa</span>
                  <span className="font-semibold text-white">{motorcycle.plate || '-'}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Color</span>
                  <span className="font-semibold text-white">{motorcycle.color || 'Sin definir'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MotorcycleForm;
