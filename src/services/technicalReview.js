import { get, post, put, del } from './api';

export const fetchTechnicalReviewRecords = (motorcyclePlate) => {
  const params = motorcyclePlate ? `?motorcyclePlate=${encodeURIComponent(motorcyclePlate)}` : '';
  return get(`/technical-review${params}`);
};
export const fetchTechnicalReviewRecordById = (id) => get(`/technical-review/${id}`);
export const createTechnicalReviewRecord = (data) => post('/technical-review', data);
export const updateTechnicalReviewRecord = (id, data) => put(`/technical-review/${id}`, data);
export const deleteTechnicalReviewRecord = (id) => del(`/technical-review/${id}`);
