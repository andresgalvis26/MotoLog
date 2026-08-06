import { get, del, upload } from './api';

export const fetchMaintenanceRecords = (motorcyclePlate) => {
  const params = motorcyclePlate ? `?motorcyclePlate=${encodeURIComponent(motorcyclePlate)}` : '';
  return get(`/maintenance${params}`);
};

export const fetchMaintenanceRecordById = (id) => get(`/maintenance/${id}`);

export const createMaintenanceRecord = (data) => {
  const formData = new FormData();
  formData.append('motorcyclePlate', data.motorcyclePlate);
  formData.append('maintenanceType', data.maintenanceType);
  if (data.description) formData.append('description', data.description);
  if (data.mileage != null) formData.append('mileage', data.mileage.toString());
  formData.append('maintenanceDate', data.maintenanceDate);
  if (data.nextMaintenanceMileage != null) formData.append('nextMaintenanceMileage', data.nextMaintenanceMileage.toString());
  if (data.nextMaintenanceDate) formData.append('nextMaintenanceDate', data.nextMaintenanceDate);
  formData.append('nextMaintenanceCompleted', data.nextMaintenanceCompleted ? 'true' : 'false');
  if (data.cost != null) formData.append('cost', data.cost.toString());
  if (data.file) formData.append('file', data.file);
  return upload('/maintenance', formData);
};

export const updateMaintenanceRecord = (id, data) => {
  const formData = new FormData();
  formData.append('motorcyclePlate', data.motorcyclePlate);
  formData.append('maintenanceType', data.maintenanceType);
  if (data.description) formData.append('description', data.description);
  if (data.mileage != null) formData.append('mileage', data.mileage.toString());
  formData.append('maintenanceDate', data.maintenanceDate);
  if (data.nextMaintenanceMileage != null) formData.append('nextMaintenanceMileage', data.nextMaintenanceMileage.toString());
  if (data.nextMaintenanceDate) formData.append('nextMaintenanceDate', data.nextMaintenanceDate);
  formData.append('nextMaintenanceCompleted', data.nextMaintenanceCompleted ? 'true' : 'false');
  if (data.cost != null) formData.append('cost', data.cost.toString());
  formData.append('removeFile', data.removeFile ? 'true' : 'false');
  if (data.file) formData.append('file', data.file);
  return upload(`/maintenance/${id}`, formData, 'POST');
};

export const deleteMaintenanceRecord = (id) => del(`/maintenance/${id}`);
