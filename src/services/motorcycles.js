import { get, post, put, del } from './api';

export const fetchMotorcycles = () => get('/motorcycles');
export const fetchMotorcycleByPlate = (plate) => get(`/motorcycles/${encodeURIComponent(plate)}`);
export const createMotorcycle = (data) => post('/motorcycles', data);
export const updateMotorcycle = (plate, data) => put(`/motorcycles/${encodeURIComponent(plate)}`, data);
export const deleteMotorcycle = (plate) => del(`/motorcycles/${encodeURIComponent(plate)}`);
