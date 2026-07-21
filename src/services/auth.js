import { post } from './api';

export const loginUser = (credentials) => post('/auth/login', credentials);
