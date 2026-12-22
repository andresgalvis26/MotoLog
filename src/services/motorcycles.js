import { get, del, upload } from './api';

export const fetchMotorcycles = ({ includeArchived = false } = {}) => {
  const params = includeArchived ? '?includeArchived=true' : '';
  return get(`/motorcycles${params}`);
};
export const fetchMotorcycleByPlate = (plate) => get(`/motorcycles/${encodeURIComponent(plate)}`);

export const archiveMotorcycle = (plate) => upload(`/motorcycles/${encodeURIComponent(plate)}/archive`, new FormData(), 'POST');
export const unarchiveMotorcycle = (plate) => upload(`/motorcycles/${encodeURIComponent(plate)}/unarchive`, new FormData(), 'POST');

export const createMotorcycle = (data) => {
  const formData = new FormData();
  formData.append('plate', data.plate);
  formData.append('brand', data.brand);
  formData.append('model', data.model);
  if (data.color) formData.append('color', data.color);
  if (data.photoFile) formData.append('photo', data.photoFile);
  return upload('/motorcycles', formData);
};

export const updateMotorcycle = (plate, data) => {
  const formData = new FormData();
  formData.append('brand', data.brand);
  formData.append('model', data.model);
  if (data.color) formData.append('color', data.color);
  formData.append('removePhoto', data.removePhoto ? 'true' : 'false');
  if (data.photoFile) formData.append('photo', data.photoFile);
  return upload(`/motorcycles/${encodeURIComponent(plate)}`, formData, 'POST');
};

export const deleteMotorcycle = (plate) => del(`/motorcycles/${encodeURIComponent(plate)}`);
