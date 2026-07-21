import { get, del, upload } from './api';

export const fetchSoatRecords = (motorcyclePlate) => {
  const params = motorcyclePlate ? `?motorcyclePlate=${encodeURIComponent(motorcyclePlate)}` : '';
  return get(`/soat${params}`);
};

export const fetchSoatRecordById = (id) => get(`/soat/${id}`);

export const createSoatRecord = (data) => {
  const formData = new FormData();
  formData.append('motorcyclePlate', data.motorcyclePlate);
  formData.append('issueDate', data.issueDate);
  formData.append('expiryDate', data.expiryDate);
  if (data.file) formData.append('file', data.file);
  return upload('/soat', formData);
};

export const updateSoatRecord = (id, data) => {
  const formData = new FormData();
  formData.append('motorcyclePlate', data.motorcyclePlate);
  formData.append('issueDate', data.issueDate);
  formData.append('expiryDate', data.expiryDate);
  formData.append('removeFile', data.removeFile ? 'true' : 'false');
  if (data.file) formData.append('file', data.file);
  return upload(`/soat/${id}`, formData, 'POST');
};

export const deleteSoatRecord = (id) => del(`/soat/${id}`);
