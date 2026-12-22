import { get, del, upload } from './api';

export const fetchTaxRecords = ({ motorcyclePlate, year } = {}) => {
  const params = new URLSearchParams();
  if (motorcyclePlate) params.set('motorcyclePlate', motorcyclePlate);
  if (year !== undefined && year !== null && year !== '') params.set('year', String(year));
  const query = params.toString();
  return get(`/taxes${query ? `?${query}` : ''}`);
};

export const fetchTaxRecordById = (id) => get(`/taxes/${id}`);

const buildTaxFormData = (data) => {
  const formData = new FormData();
  formData.append('motorcyclePlate', data.motorcyclePlate);
  formData.append('year', String(data.year));
  formData.append('departmentalTax', String(data.departmentalTax));
  formData.append('municipalTax', String(data.municipalTax));
  if (data.paymentDate) formData.append('paymentDate', data.paymentDate);
  if (data.file) formData.append('file', data.file);
  formData.append('removeFile', data.removeFile ? 'true' : 'false');
  return formData;
};

export const createTaxRecord = (data) => upload('/taxes', buildTaxFormData(data));

export const updateTaxRecord = (id, data) => upload(`/taxes/${id}`, buildTaxFormData(data), 'POST');

export const deleteTaxRecord = (id) => del(`/taxes/${id}`);
