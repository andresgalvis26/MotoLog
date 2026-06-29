import { get, post, put, del } from './api';

export const fetchMaintenanceRecords = (motorcyclePlate) => {
  const params = motorcyclePlate ? `?motorcyclePlate=${encodeURIComponent(motorcyclePlate)}` : '';
  return get(`/maintenance${params}`);
};
export const fetchMaintenanceRecordById = (id) => get(`/maintenance/${id}`);
export const createMaintenanceRecord = (data) => post('/maintenance', data);
export const updateMaintenanceRecord = (id, data) => put(`/maintenance/${id}`, data);
export const deleteMaintenanceRecord = (id) => del(`/maintenance/${id}`);
