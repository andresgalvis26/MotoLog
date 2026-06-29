import { get, post, put, del } from './api';

export const fetchSoatRecords = (motorcyclePlate) => {
  const params = motorcyclePlate ? `?motorcyclePlate=${encodeURIComponent(motorcyclePlate)}` : '';
  return get(`/soat${params}`);
};
export const fetchSoatRecordById = (id) => get(`/soat/${id}`);
export const createSoatRecord = (data) => post('/soat', data);
export const updateSoatRecord = (id, data) => put(`/soat/${id}`, data);
export const deleteSoatRecord = (id) => del(`/soat/${id}`);
