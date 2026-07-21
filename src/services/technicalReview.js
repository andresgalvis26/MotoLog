import { get, del, upload } from './api';

export const fetchTechnicalReviewRecords = (motorcyclePlate) => {
  const params = motorcyclePlate ? `?motorcyclePlate=${encodeURIComponent(motorcyclePlate)}` : '';
  return get(`/technical-review${params}`);
};

export const fetchTechnicalReviewRecordById = (id) => get(`/technical-review/${id}`);

export const createTechnicalReviewRecord = (data) => {
  const formData = new FormData();
  formData.append('motorcyclePlate', data.motorcyclePlate);
  formData.append('reviewDate', data.reviewDate);
  formData.append('nextReviewDate', data.nextReviewDate);
  if (data.file) formData.append('file', data.file);
  return upload('/technical-review', formData);
};

export const updateTechnicalReviewRecord = (id, data) => {
  const formData = new FormData();
  formData.append('motorcyclePlate', data.motorcyclePlate);
  formData.append('reviewDate', data.reviewDate);
  formData.append('nextReviewDate', data.nextReviewDate);
  formData.append('removeFile', data.removeFile ? 'true' : 'false');
  if (data.file) formData.append('file', data.file);
  return upload(`/technical-review/${id}`, formData, 'POST');
};

export const deleteTechnicalReviewRecord = (id) => del(`/technical-review/${id}`);
