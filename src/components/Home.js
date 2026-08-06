import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Bike, Wrench, ShieldCheck, ClipboardCheck, ArrowRight, Activity, Sparkles, ChevronRight, AlertTriangle, TimerReset, CalendarDays } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { fetchMotorcycles } from '../services/motorcycles';
import { fetchSoatRecords } from '../services/soat';
import { fetchTechnicalReviewRecords } from '../services/technicalReview';
import { fetchMaintenanceRecords } from '../services/maintenance';
import { CardGridSkeleton, PageHeaderSkeleton, SkeletonBox, StatsSkeleton } from './ui/Skeleton';
import { getExpiryMeta, parseDateOnly, getToday } from '../utils/expiry';

const COLORS = {
  active: '#22c55e',
  expired: '#ef4444',
};

const PIE_COLORS = ['#22c55e', '#ef4444'];

const MODULE_THEME = {
  blue: { light: 'bg-blue-50', hover: 'group-hover:bg-blue-100', icon: 'text-blue-600', dark: 'text-blue-600' },
  green: { light: 'bg-green-50', hover: 'group-hover:bg-green-100', icon: 'text-green-600', dark: 'text-green-600' },
  purple: { light: 'bg-purple-50', hover: 'group-hover:bg-purple-100', icon: 'text-purple-600', dark: 'text-purple-600' },
  orange: { light: 'bg-orange-50', hover: 'group-hover:bg-orange-100', icon: 'text-orange-600', dark: 'text-orange-600' },
};

const STATUS_STYLE = {
  expired: {
    chip: 'bg-red-100 text-red-700',
    bar: 'bg-red-500',
    track: 'bg-red-100',
  },
  urgent: {
    chip: 'bg-amber-100 text-amber-700',
    bar: 'bg-amber-500',
    track: 'bg-amber-100',
  },
  warning: {
    chip: 'bg-yellow-100 text-yellow-700',
    bar: 'bg-yellow-500',
    track: 'bg-yellow-100',
  },
  healthy: {
    chip: 'bg-emerald-100 text-emerald-700',
    bar: 'bg-emerald-500',
    track: 'bg-emerald-100',
  },
  unknown: {
    chip: 'bg-slate-100 text-slate-700',
    bar: 'bg-slate-400',
    track: 'bg-slate-100',
  },
};

const CALENDAR_EVENT_THEME = {
  SOAT: {
    dot: 'bg-green-500',
    dotSoft: 'bg-green-200',
    chip: 'bg-green-100 text-green-700',
    border: 'border-green-200',
    soft: 'bg-green-50',
  },
  'Revision T-M': {
    dot: 'bg-purple-500',
    dotSoft: 'bg-purple-200',
    chip: 'bg-purple-100 text-purple-700',
    border: 'border-purple-200',
    soft: 'bg-purple-50',
  },
  Mantenimiento: {
    dot: 'bg-orange-500',
    dotSoft: 'bg-orange-200',
    chip: 'bg-orange-100 text-orange-700',
    border: 'border-orange-200',
    soft: 'bg-orange-50',
  },
};

const CALENDAR_TYPE_SHORT = {
  SOAT: 'SOAT',
  'Revision T-M': 'RTM',
  Mantenimiento: 'MTO',
};

const getDaySummaryLabel = (dayEvents) => {
  if (dayEvents.length === 0) return '';

  const uniqueTypes = [...new Set(dayEvents.map((event) => event.type))];
  if (uniqueTypes.length === 1) {
    return `${dayEvents.length} ${CALENDAR_TYPE_SHORT[uniqueTypes[0]]}`;
  }

  return `${dayEvents.length} REG`;
};

const isSameCalendarDate = (left, right) => {
  if (!left || !right) return false;

  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate();
};

const StatCard = ({ icon: Icon, label, value, color, helper }) => (
  <div className="surface-card surface-card-hover p-5 md:p-6">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800">{value}</p>
        <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-slate-400">{helper}</p>
      </div>
      <div className={`rounded-2xl p-3 shadow-sm ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

const QuickActionCard = ({ to, icon: Icon, label, description, theme }) => (
  <Link to={to} className="surface-card surface-card-hover group flex flex-col items-start p-6 text-left">
    <div className={`mb-4 rounded-2xl p-4 ${theme.light} ${theme.hover} transition-colors`}>
      <Icon className={`w-8 h-8 ${theme.icon} transition-colors`} />
    </div>
    <h3 className="text-lg font-semibold text-slate-800">{label}</h3>
    <p className="mt-1 text-sm text-slate-500">{description}</p>
    <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 transition-colors group-hover:text-slate-800">
      Abrir
      <ArrowRight className={`w-4 h-4 ${theme.dark}`} />
    </div>
  </Link>
);

const DonutChartCard = ({ title, data }) => (
  <div className="surface-card p-6">
    <h3 className="mb-4 text-lg font-semibold text-slate-800">{title}</h3>
    <div className="flex items-center justify-center gap-4">
      <ResponsiveContainer width={160} height={160}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={70} dataKey="value" startAngle={90} endAngle={-270}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={PIE_COLORS[index]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="space-y-2">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2 text-sm text-slate-600">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span>{item.name}: <strong>{item.value}</strong></span>
          </div>
        ))}
        <p className="mt-2 text-xs text-slate-400">Total: {data.reduce((a, b) => a + b.value, 0)} registros</p>
      </div>
    </div>
  </div>
);

const ExpiryAlertCard = ({ item }) => {
  const style = STATUS_STYLE[item.meta.status] || STATUS_STYLE.unknown;

  return (
    <div className="rounded-[24px] border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">{item.plate}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-400">{item.kind}</p>
        </div>
        <span className={`soft-chip ${style.chip}`}>{item.meta.label}</span>
      </div>
      <p className="mt-3 text-sm text-slate-500">Vence el {item.date}</p>
      <div className={`mt-4 h-2 w-full overflow-hidden rounded-full ${style.track}`}>
        <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${item.meta.progress}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
        <span>Vida util restante</span>
        <span>{item.meta.progress}%</span>
      </div>
    </div>
  );
};

const MaintenanceAlertCard = ({ item }) => (
  <div className="rounded-[24px] border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-slate-800">{item.plate}</p>
        <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-400">Mantenimiento</p>
      </div>
      <span className="soft-chip bg-blue-100 text-blue-700">{item.nextMaintenanceMileage} km</span>
    </div>
    <p className="mt-3 text-sm text-slate-500">{item.maintenanceType}</p>
    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-blue-100">
      <div className="h-full w-full rounded-full bg-blue-500" />
    </div>
    <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
      <span>Próximo control programado</span>
      <span>{item.nextMaintenanceMileage} km</span>
    </div>
  </div>
);

const DashboardCalendarCard = ({ events }) => {
  const navigate = useNavigate();
  const getEventsForDate = useMemo(() => (
    (date) => events.filter((event) => event.dateObj && isSameCalendarDate(event.dateObj, date))
  ), [events]);

  const initialSelectedDate = useMemo(() => {
    const today = getToday();
    const sortedEvents = [...events].sort((a, b) => (a.dateObj || today) - (b.dateObj || today));
    const nextEvent = sortedEvents.find((event) => event.dateObj && event.dateObj >= today);
    return nextEvent?.dateObj || sortedEvents[0]?.dateObj || today;
  }, [events]);

  const [month, setMonth] = useState(initialSelectedDate);
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate);

  useEffect(() => {
    setMonth(initialSelectedDate);
    setSelectedDate(initialSelectedDate);
  }, [initialSelectedDate]);

  const selectedKey = format(selectedDate, 'yyyy-MM-dd');
  const selectedEvents = getEventsForDate(selectedDate);
  const selectedTypes = [...new Set(selectedEvents.map((event) => event.type))];
  const monthEvents = events.filter((event) => event.dateObj && event.dateObj.getMonth() === month.getMonth() && event.dateObj.getFullYear() === month.getFullYear());
  const sortedMonthEvents = [...monthEvents].sort((a, b) => a.dateObj - b.dateObj);
  const monthEventDays = new Set(sortedMonthEvents.map((event) => event.dateKey)).size;

  const markedDays = events.map((event) => event.dateObj).filter(Boolean);
  const soatDays = events.filter((event) => event.type === 'SOAT').map((event) => event.dateObj).filter(Boolean);
  const tmDays = events.filter((event) => event.type === 'Revision T-M').map((event) => event.dateObj).filter(Boolean);
  const maintenanceDays = events.filter((event) => event.type === 'Mantenimiento').map((event) => event.dateObj).filter(Boolean);

  const CalendarDayButton = ({ day, modifiers, ...buttonProps }) => {
    const date = day.date;
    const dayEvents = getEventsForDate(date);
    const types = [...new Set(dayEvents.map((event) => event.type))].slice(0, 3);
    const daySummaryLabel = getDaySummaryLabel(dayEvents);
    const summary = dayEvents
      .slice(0, 3)
      .map((event) => `${event.type}: ${event.title} (${event.plate})`)
      .join(' | ');

    return (
      <button {...buttonProps} title={summary || undefined}>
        <div className="flex h-full w-full flex-col justify-between gap-1 p-1 sm:p-1.5">
          <div className="flex items-start justify-between gap-1">
            <span className="text-xs font-semibold leading-none sm:text-sm">{date.getDate()}</span>
            {dayEvents.length > 0 ? (
              <span className="inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-slate-900/90 px-1.5 py-0.5 text-[0.55rem] font-bold leading-none text-white shadow-sm dark:bg-blue-600/90 sm:text-[0.6rem]">
                {dayEvents.length}
              </span>
            ) : null}
          </div>
          {!modifiers.outside && types.length > 0 ? (
            <div className="flex flex-col items-center gap-1 pb-0.5">
              <span className="inline-flex rounded-full bg-white/95 px-2 py-1 text-[0.5rem] font-extrabold uppercase leading-none tracking-[0.14em] text-slate-800 shadow-sm ring-1 ring-black/5 sm:px-2.5 sm:text-[0.58rem] dark:bg-slate-950/90 dark:text-slate-100 dark:ring-white/10">
                {daySummaryLabel}
              </span>
              <div className="hidden items-center justify-center gap-1 sm:flex">
                {types.map((type) => (
                  <span
                    key={type}
                    className={`h-1.5 w-1.5 rounded-full ${CALENDAR_EVENT_THEME[type]?.dot || 'bg-slate-400'}`}
                  />
                ))}
              </div>
            </div>
          ) : <span className="hidden sm:block" />}
        </div>
      </button>
    );
  };

  const handleMonthChange = (nextMonth) => {
    setMonth(nextMonth);

    const firstEventInMonth = [...events]
      .filter((event) => event.dateObj && event.dateObj.getMonth() === nextMonth.getMonth() && event.dateObj.getFullYear() === nextMonth.getFullYear())
      .sort((a, b) => a.dateObj - b.dateObj)[0];

    setSelectedDate(firstEventInMonth?.dateObj || new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 1));
  };

  return (
    <div className="surface-card p-4 sm:p-6">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Calendario de Registros</h3>
          <p className="mt-1 text-sm text-slate-500">Visualiza cuándo se registraron SOAT, revisiones técnico-mecánicas y mantenimientos.</p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            {format(month, 'MMMM yyyy', { locale: es })}: {sortedMonthEvents.length} registro{sortedMonthEvents.length === 1 ? '' : 's'} en {monthEventDays} dia{monthEventDays === 1 ? '' : 's'} con actividad
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(CALENDAR_EVENT_THEME).map(([label, theme]) => (
            <span key={label} className={`soft-chip ${theme.chip}`}>
              <span className={`mr-2 h-2 w-2 rounded-full ${theme.dot}`} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <div className="rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <DayPicker
            mode="single"
            month={month}
            onMonthChange={handleMonthChange}
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            locale={es}
            showOutsideDays
            modifiers={{
              hasEvent: markedDays,
              soatEvent: soatDays,
              tmEvent: tmDays,
              maintenanceEvent: maintenanceDays,
            }}
            modifiersClassNames={{
              hasEvent: 'motolog-calendar-has-event',
              soatEvent: 'motolog-calendar-soat-event',
              tmEvent: 'motolog-calendar-tm-event',
              maintenanceEvent: 'motolog-calendar-maintenance-event',
            }}
            className="motolog-day-picker motolog-dashboard-calendar"
            classNames={{
              root: 'w-full text-sm text-slate-700 dark:text-slate-200',
              months: 'w-full',
              month: 'w-full space-y-4',
              month_caption: 'flex items-center justify-between gap-3 px-1',
              caption_label: 'text-base font-semibold capitalize text-slate-800 dark:text-slate-100',
              nav: 'flex items-center gap-1',
              button_previous: 'inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-white hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
              button_next: 'inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-white hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
              chevron: 'h-4 w-4 fill-current',
              month_grid: 'w-full border-separate border-spacing-0.5 sm:border-spacing-1',
              weekdays: 'grid grid-cols-7 gap-1',
              weekday: 'py-2 text-center text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500',
              week: 'grid grid-cols-7 gap-1',
              day: 'aspect-square min-h-[3.35rem] w-full sm:min-h-[4.2rem] lg:min-h-[4.6rem]',
              day_button: 'flex h-full min-h-[3.35rem] w-full items-stretch justify-center rounded-2xl border border-transparent bg-white/70 p-0 text-sm font-medium text-slate-700 transition-all hover:border-slate-200 hover:bg-white hover:text-slate-900 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white sm:min-h-[4.2rem] lg:min-h-[4.6rem]',
              selected: 'rounded-2xl border-slate-900/20 ring-2 ring-slate-900/15 shadow-[0_12px_30px_-18px_rgba(15,23,42,0.55)] dark:border-blue-500/30 dark:ring-blue-500/35',
              today: 'font-bold text-blue-600 dark:text-blue-400',
              outside: 'text-slate-300 dark:text-slate-600',
              disabled: 'cursor-not-allowed text-slate-300 dark:text-slate-600',
            }}
            components={{ DayButton: CalendarDayButton }}
          />
        </div>

        <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <div className="rounded-[24px] bg-slate-900 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Fecha seleccionada</p>
            <h4 className="mt-2 text-xl font-semibold capitalize">{format(selectedDate, "d 'de' MMMM, yyyy", { locale: es })}</h4>
            {selectedTypes.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedTypes.map((type) => {
                  const theme = CALENDAR_EVENT_THEME[type] || CALENDAR_EVENT_THEME.Mantenimiento;
                  return <span key={type} className={`soft-chip ${theme.chip}`}>{type}</span>;
                })}
              </div>
            ) : null}
            <p className="mt-2 text-sm text-slate-300">
              {selectedEvents.length > 0
                ? `${selectedEvents.length} registro${selectedEvents.length === 1 ? '' : 's'} encontrado${selectedEvents.length === 1 ? '' : 's'} para este día.`
                : 'No hay registros cargados para esta fecha del mes visible.'}
            </p>
            {selectedEvents.length > 0 ? (
              <p className="mt-2 text-sm text-slate-400">
                {selectedEvents[0].title} para {selectedEvents[0].plate}
                {selectedEvents.length > 1 ? ` y ${selectedEvents.length - 1} más` : ''}.
              </p>
            ) : null}
          </div>

          <div className="rounded-[24px] border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-800">Resumen del mes</p>
              <span className="soft-chip bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">{sortedMonthEvents.length} eventos</span>
            </div>
            <div className="space-y-3">
              {sortedMonthEvents.length > 0 ? (
                sortedMonthEvents.map((event) => {
                  const theme = CALENDAR_EVENT_THEME[event.type] || CALENDAR_EVENT_THEME.Mantenimiento;
                  const isSelected = event.dateKey === selectedKey;
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => {
                        setSelectedDate(event.dateObj);
                        navigate(event.route);
                      }}
                      className={`w-full rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm ${theme.border} ${theme.soft} ${isSelected ? 'ring-2 ring-slate-900/10 dark:ring-blue-500/40' : ''} dark:border-slate-700 dark:bg-slate-900`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className={`soft-chip ${theme.chip}`}>{event.type}</span>
                          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{format(event.dateObj, "d 'de' MMM", { locale: es })}</p>
                          <p className="mt-3 text-sm font-semibold text-slate-800">{event.plate}</p>
                          <p className="mt-1 text-sm text-slate-500">{event.title}</p>
                          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Abrir registro</p>
                        </div>
                        <CalendarDays className="h-5 w-5 text-slate-300" />
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="rounded-2xl bg-white p-4 text-sm text-slate-500 dark:bg-slate-950/50">
                  Este mes no tiene registros. Navega a otro mes para inspeccionar SOAT, RTM y mantenimiento.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function Home() {
  const [stats, setStats] = useState({
    motorcycles: 0,
    soatActive: 0,
    soatExpired: 0,
    tmActive: 0,
    tmExpired: 0,
    maintenanceCount: 0,
    maintenanceByType: [],
    expiringSoonCount: 0,
    urgentCount: 0,
    warningCount: 0,
    alerts: [],
    maintenanceAlerts: [],
    calendarEvents: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [motorcycles, soatRecords, tmRecords, maintenanceRecords] = await Promise.all([
          fetchMotorcycles(),
          fetchSoatRecords(),
          fetchTechnicalReviewRecords(),
          fetchMaintenanceRecords(),
        ]);

        const soatMetas = soatRecords.map((record) => ({
          ...record,
          meta: getExpiryMeta({ startDate: record.issueDate, endDate: record.expiryDate }),
        }));

        const tmMetas = tmRecords.map((record) => ({
          ...record,
          meta: getExpiryMeta({ startDate: record.reviewDate, endDate: record.nextReviewDate }),
        }));

        const soatActive = soatMetas.filter((r) => r.meta.daysRemaining >= 0).length;
        const soatExpired = soatMetas.length - soatActive;

        const tmActive = tmMetas.filter((r) => r.meta.daysRemaining >= 0).length;
        const tmExpired = tmMetas.length - tmActive;

        const typeMap = {};
        maintenanceRecords.forEach((r) => {
          typeMap[r.maintenanceType] = (typeMap[r.maintenanceType] || 0) + 1;
        });

        const maintenanceByType = Object.entries(typeMap)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 6);

        const maintenanceAlerts = maintenanceRecords
          .filter((record) => record.nextMaintenanceMileage != null && !record.nextMaintenanceCompleted)
          .sort((a, b) => a.nextMaintenanceMileage - b.nextMaintenanceMileage)
          .slice(0, 4)
          .map((record) => ({
            plate: record.motorcyclePlate,
            maintenanceType: record.maintenanceType,
            nextMaintenanceMileage: record.nextMaintenanceMileage,
          }));

        const alerts = [
          ...soatMetas.map((record) => ({
            kind: 'SOAT',
            plate: record.motorcyclePlate,
            date: record.expiryDate,
            meta: record.meta,
          })),
          ...tmMetas.map((record) => ({
            kind: 'Revision T-M',
            plate: record.motorcyclePlate,
            date: record.nextReviewDate,
            meta: record.meta,
          })),
        ]
          .filter((item) => item.meta.daysRemaining != null && item.meta.daysRemaining <= 30)
          .sort((a, b) => a.meta.daysRemaining - b.meta.daysRemaining)
          .slice(0, 4);

        const urgentCount = [...soatMetas, ...tmMetas].filter((item) => item.meta.status === 'urgent').length;
        const warningCount = [...soatMetas, ...tmMetas].filter((item) => item.meta.status === 'warning').length;

        const calendarEvents = [
          ...soatRecords.map((record) => {
            const dateObj = parseDateOnly(record.issueDate);
            return {
              id: `soat-${record.id}`,
              type: 'SOAT',
              plate: record.motorcyclePlate,
              title: 'Inicio de cobertura SOAT',
              route: `/soat/edit/${record.id}`,
              dateKey: dateObj ? format(dateObj, 'yyyy-MM-dd') : null,
              dateObj,
            };
          }),
          ...tmRecords.map((record) => {
            const dateObj = parseDateOnly(record.reviewDate);
            return {
              id: `tm-${record.id}`,
              type: 'Revision T-M',
              plate: record.motorcyclePlate,
              title: 'Registro de revisión técnico-mecánica',
              route: `/technical-review/edit/${record.id}`,
              dateKey: dateObj ? format(dateObj, 'yyyy-MM-dd') : null,
              dateObj,
            };
          }),
          ...maintenanceRecords.map((record) => {
            const dateObj = parseDateOnly(record.maintenanceDate);
            return {
              id: `maintenance-${record.id}`,
              type: 'Mantenimiento',
              plate: record.motorcyclePlate,
              title: record.maintenanceType,
              route: `/maintenance/edit/${record.id}`,
              dateKey: dateObj ? format(dateObj, 'yyyy-MM-dd') : null,
              dateObj,
            };
          }),
          ...maintenanceRecords.flatMap((record) => {
            if (!record.nextMaintenanceDate) return [];
            const dateObj = parseDateOnly(record.nextMaintenanceDate);
            if (!dateObj) return [];
            return [{
              id: `maintenance-next-${record.id}`,
              type: 'Mantenimiento',
              plate: record.motorcyclePlate,
              title: `Próximo: ${record.maintenanceType}`,
              route: `/maintenance/edit/${record.id}`,
              dateKey: format(dateObj, 'yyyy-MM-dd'),
              dateObj,
            }];
          }),
        ].filter((event) => event.dateKey && event.dateObj);

        setStats({
          motorcycles: motorcycles.length,
          soatActive,
          soatExpired,
          tmActive,
          tmExpired,
          maintenanceCount: maintenanceRecords.length,
          maintenanceByType,
          expiringSoonCount: alerts.length,
          urgentCount,
          warningCount,
          alerts,
          maintenanceAlerts,
          calendarEvents,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="module-page">
        <PageHeaderSkeleton />
        <StatsSkeleton />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_1.1fr_0.9fr]">
          <div className="surface-card p-6"><SkeletonBox className="h-56 w-full rounded-[24px]" /></div>
          <div className="surface-card p-6"><SkeletonBox className="h-56 w-full rounded-[24px]" /></div>
          <div className="surface-card p-6"><SkeletonBox className="h-56 w-full rounded-[24px]" /></div>
        </div>
        <CardGridSkeleton cards={4} detailRows={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card">
        <p className="mb-2 text-lg font-semibold text-red-500">Error al cargar el panel</p>
        <p className="text-sm text-slate-400">{error}</p>
      </div>
    );
  }

  const soatData = [
    { name: 'Vigentes', value: stats.soatActive, color: COLORS.active },
    { name: 'Vencidos', value: stats.soatExpired, color: COLORS.expired },
  ];

  const tmData = [
    { name: 'Vigentes', value: stats.tmActive, color: COLORS.active },
    { name: 'Vencidas', value: stats.tmExpired, color: COLORS.expired },
  ];

  return (
    <div className="module-page">
      <div className="module-hero overflow-hidden">
        <div className="module-hero-inner">
          <div className="space-y-4">
            <span className="module-kicker">
              <Sparkles className="h-4 w-4" />
              Centro de mando
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Panel de Control</h1>
              <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
                Una vista ejecutiva de tu flota, el estado documental y el pulso de mantenimiento de MotoLog.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <span className="module-count-pill">{stats.motorcycles} motos registradas</span>
              <span className="module-count-pill">{stats.expiringSoonCount} alertas proximas</span>
              <span className="module-count-pill">{stats.urgentCount} criticas 7 dias</span>
              <span className="module-count-pill">{stats.warningCount} por vencer 30 dias</span>
            </div>
          </div>

          <div className="glass-panel max-w-md p-5 text-slate-800">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-900 p-3 text-white dark:bg-blue-600">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">Estado general</p>
                <p className="text-sm text-slate-500">Resumen instantaneo de actividad</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/70">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">SOAT vigente</p>
                <p className="mt-2 text-2xl font-bold text-green-600">{stats.soatActive}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/70">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">T-M vigente</p>
                <p className="mt-2 text-2xl font-bold text-purple-600">{stats.tmActive}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Bike} label="Motocicletas" value={stats.motorcycles} color="bg-blue-500" helper="flota registrada" />
        <StatCard icon={ShieldCheck} label="SOAT Vigentes" value={stats.soatActive} color="bg-green-500" helper={`${stats.soatExpired} vencidos`} />
        <StatCard icon={ClipboardCheck} label="T-M Vigentes" value={stats.tmActive} color="bg-purple-500" helper={`${stats.tmExpired} vencidas`} />
        <StatCard icon={Wrench} label="Mantenimientos" value={stats.maintenanceCount} color="bg-orange-500" helper="servicios documentados" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_1.1fr_0.9fr]">
        <DonutChartCard title="Estado SOAT" data={soatData} />
        <DonutChartCard title="Estado Revisión T-M" data={tmData} />
        <div className="surface-card p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">Alertas proximas</h3>
              <p className="mt-1 text-sm text-slate-500">Vencimientos en 30 dias o menos</p>
            </div>
            <div className="rounded-2xl bg-slate-100 p-3 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {stats.alerts.length > 0 ? (
              stats.alerts.map((item) => <ExpiryAlertCard key={`${item.kind}-${item.plate}-${item.date}`} item={item} />)
            ) : (
              <div className="rounded-[24px] bg-slate-50 p-5 text-sm text-slate-500 dark:bg-slate-900/70">
                No hay vencimientos cercanos. Todo va al dia.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="surface-card p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Centro de Alertas</h3>
            <p className="mt-1 text-sm text-slate-500">Documentos por vencer y próximos controles de mantenimiento.</p>
          </div>
          <div className="rounded-2xl bg-slate-100 p-3 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="space-y-4">
            <p className="text-sm font-semibold text-slate-700">Alertas documentales</p>
            {stats.alerts.length > 0 ? (
              stats.alerts.map((item) => <ExpiryAlertCard key={`${item.kind}-${item.plate}-${item.date}`} item={item} />)
            ) : (
              <div className="rounded-[24px] bg-slate-50 p-5 text-sm text-slate-500 dark:bg-slate-900/70">
                No hay documentos próximos a vencer.
              </div>
            )}
          </div>
          <div className="space-y-4">
            <p className="text-sm font-semibold text-slate-700">Próximos mantenimientos</p>
            {stats.maintenanceAlerts.length > 0 ? (
              stats.maintenanceAlerts.map((item) => <MaintenanceAlertCard key={`${item.plate}-${item.nextMaintenanceMileage}`} item={item} />)
            ) : (
              <div className="rounded-[24px] bg-slate-50 p-5 text-sm text-slate-500 dark:bg-slate-900/70">
                No hay mantenimientos programados con kilometraje próximo.
              </div>
            )}
          </div>
        </div>
      </div>

      <DashboardCalendarCard events={stats.calendarEvents} />

      {stats.maintenanceByType.length > 0 && (
        <div className="surface-card p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">Mantenimientos por Tipo</h3>
              <p className="mt-1 text-sm text-slate-500">Distribucion de servicios mas frecuentes</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-300" />
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.maintenanceByType} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#64748b' }} width={140} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[0, 10, 10, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">Acceso Rapido</h2>
            <p className="mt-1 text-sm text-slate-500">Navega directo a los modulos principales</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            <TimerReset className="h-3.5 w-3.5" />
            Gestion diaria
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <QuickActionCard to="/motorcycles" icon={Bike} label="Mis Motos" description="Administra tus motocicletas" theme={MODULE_THEME.blue} />
          <QuickActionCard to="/maintenance" icon={Wrench} label="Mantenimiento" description="Registra servicios y reparaciones" theme={MODULE_THEME.orange} />
          <QuickActionCard to="/soat" icon={ShieldCheck} label="SOAT" description="Controla tus polizas" theme={MODULE_THEME.green} />
          <QuickActionCard to="/technical-review" icon={ClipboardCheck} label="Revision T-M" description="Revisiones tecnico-mecanicas" theme={MODULE_THEME.purple} />
        </div>
      </div>
    </div>
  );
}

export default Home;
