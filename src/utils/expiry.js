const DAY_MS = 1000 * 60 * 60 * 24;

export const parseDateOnly = (value) => {
  if (!value) return null;
  return new Date(`${value}T00:00:00`);
};

export const getToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

export const getDaysUntil = (targetDate) => {
  const target = parseDateOnly(targetDate);
  if (!target) return null;
  return Math.ceil((target - getToday()) / DAY_MS);
};

export const getExpiryStatus = (daysRemaining) => {
  if (daysRemaining == null) return 'unknown';
  if (daysRemaining < 0) return 'expired';
  if (daysRemaining <= 7) return 'urgent';
  if (daysRemaining <= 30) return 'warning';
  return 'healthy';
};

export const getRemainingProgress = (startDate, endDate) => {
  const start = parseDateOnly(startDate);
  const end = parseDateOnly(endDate);
  const today = getToday();

  if (!start || !end) return 0;

  const total = Math.max(1, Math.ceil((end - start) / DAY_MS));
  const remaining = Math.max(0, Math.ceil((end - today) / DAY_MS));

  return Math.max(0, Math.min(100, Math.round((remaining / total) * 100)));
};

export const getExpiryMeta = ({ startDate, endDate }) => {
  const daysRemaining = getDaysUntil(endDate);
  const status = getExpiryStatus(daysRemaining);
  const progress = getRemainingProgress(startDate, endDate);

  let label = 'Sin fecha';
  if (daysRemaining != null) {
    if (daysRemaining < 0) {
      label = `Vencido hace ${Math.abs(daysRemaining)} dia${Math.abs(daysRemaining) === 1 ? '' : 's'}`;
    } else if (daysRemaining === 0) {
      label = 'Vence hoy';
    } else {
      label = `Faltan ${daysRemaining} dia${daysRemaining === 1 ? '' : 's'}`;
    }
  }

  return {
    daysRemaining,
    status,
    progress,
    label,
  };
};
