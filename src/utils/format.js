import { parseDateOnly } from './expiry';

export const formatCurrency = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '—';
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(numeric);
};

export const formatDate = (value, pattern = 'd MMM yyyy') => {
  if (!value) return '—';
  const parsed = parseDateOnly(value);
  if (!parsed) return String(value);
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = months[parsed.getMonth()];
  const year = parsed.getFullYear();
  if (pattern === 'd MMM') return `${day} ${month}`;
  if (pattern === 'd MMM yyyy') return `${day} ${month} ${year}`;
  if (pattern === 'MMMM yyyy') {
    const longMonths = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return `${longMonths[parsed.getMonth()]} ${year}`;
  }
  if (pattern === "d 'de' MMMM, yyyy") {
    const longMonths = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return `${parsed.getDate()} de ${longMonths[parsed.getMonth()]} de ${year}`;
  }
  return `${day} ${month} ${year}`;
};

export const formatKm = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '—';
  return `${new Intl.NumberFormat('es-CO').format(numeric)} km`;
};
