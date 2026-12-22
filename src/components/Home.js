import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bike,
  ClipboardCheck,
  Gauge,
  Landmark,
  Plus,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { fetchMotorcycles } from '../services/motorcycles';
import { fetchSoatRecords } from '../services/soat';
import { fetchTechnicalReviewRecords } from '../services/technicalReview';
import { fetchMaintenanceRecords } from '../services/maintenance';
import { getExpiryMeta, parseDateOnly, getToday } from '../utils/expiry';
import { formatDate, formatKm } from '../utils/format';
import { PageHeader } from './ui/Primitives';

const STATUS_CHIP = {
  expired: 'chip--red',
  urgent: 'chip--amber',
  warning: 'chip--amber',
  healthy: 'chip--green',
  unknown: 'chip--neutral',
};

const STATUS_TONE = {
  expired: 'red',
  urgent: 'amber',
  warning: 'amber',
  healthy: 'green',
  unknown: 'orange',
};

const STATUS_COLOR = {
  expired: 'var(--red)',
  urgent: 'var(--amber)',
  warning: 'var(--amber)',
  healthy: 'var(--green)',
  unknown: 'var(--muted-2)',
};

const CALENDAR_EVENT_THEME = {
  SOAT: {
    dot: 'cal-dot--soat',
    chip: 'chip--green',
  },
  'Revision T-M': {
    dot: 'cal-dot--tm',
    chip: 'chip--purple',
  },
  Mantenimiento: {
    dot: 'cal-dot--maint',
    chip: 'chip--orange',
  },
};

const CALENDAR_TYPE_SHORT = {
  SOAT: 'SOAT',
  'Revision T-M': 'RTM',
  Mantenimiento: 'MTO',
};

const isSameCalendarDate = (left, right) => {
  if (!left || !right) return false;
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate();
};

const getDaySummaryLabel = (dayEvents) => {
  if (dayEvents.length === 0) return '';
  const uniqueTypes = [...new Set(dayEvents.map((event) => event.type))];
  if (uniqueTypes.length === 1) return `${dayEvents.length} ${CALENDAR_TYPE_SHORT[uniqueTypes[0]]}`;
  return `${dayEvents.length} REG`;
};

const KpiItem = ({ icon: Icon, label, value, tone, helper }) => (
  <div className="kpi-item">
    <span className={`kpi-icon kpi-icon--${tone}`}>
      <Icon className="h-5 w-5" strokeWidth={1.9} />
    </span>
    <div className="kpi-copy">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      <p className="kpi-help">{helper}</p>
    </div>
  </div>
);

const HealthRow = ({ label, icon: Icon, active, expired }) => {
  const total = active + expired;
  const percent = total > 0 ? Math.round((active / total) * 100) : 0;
  return (
    <div className="health-row">
      <div className="health-top">
        <span className="health-name">
          <Icon className="h-4 w-4" />
          {label}
        </span>
        <span className="health-counts">
          {total > 0 ? `${active} vigente${active === 1 ? '' : 's'} · ${expired} vencido${expired === 1 ? '' : 's'}` : 'Sin registros'}
        </span>
      </div>
      <div className="health-bar" aria-label={`${percent}% vigente`}>
        {total > 0 ? (
          <>
            <span className="health-bar-ok" style={{ width: `${percent}%` }} />
            <span className="health-bar-bad" style={{ width: `${100 - percent}%` }} />
          </>
        ) : null}
      </div>
      <div className="health-meta">
        <span className="health-percent">{total > 0 ? `${percent}% al día` : 'Agrega un registro para ver el estado'}</span>
        {total > 0 ? <span className="health-percent">{total} registro{total === 1 ? '' : 's'}</span> : null}
      </div>
    </div>
  );
};

const DocAlertRow = ({ item }) => {
  const Icon = item.kind === 'SOAT' ? ShieldCheck : ClipboardCheck;
  const tone = STATUS_TONE[item.meta.status] || 'amber';
  return (
    <div className="alert-row">
      <span className={`alert-icon alert-icon--${tone}`}>
        <Icon className="h-4 w-4" strokeWidth={1.9} />
      </span>
      <div className="alert-main">
        <div className="alert-title">
          <span>{item.kind}</span>
          <span className={`chip ${STATUS_CHIP[item.meta.status] || 'chip--neutral'}`}>{item.plate}</span>
        </div>
        <p className="alert-meta">Vence el {formatDate(item.date)}</p>
      </div>
      <div className="alert-side">
        <span className="alert-days">{item.meta.label}</span>
        <span className="alert-progress" style={{ color: STATUS_COLOR[item.meta.status] || 'var(--muted-2)' }}>
          <span style={{ width: `${Math.max(6, item.meta.progress)}%` }} />
        </span>
      </div>
    </div>
  );
};

const MaintenanceAlertRow = ({ item }) => (
  <div className="alert-row">
    <span className="alert-icon alert-icon--orange">
      <Wrench className="h-4 w-4" strokeWidth={1.9} />
    </span>
    <div className="alert-main">
      <div className="alert-title">
        <span>{item.maintenanceType}</span>
        <span className="chip chip--neutral">{item.plate}</span>
      </div>
      <p className="alert-meta">
        {item.nextMaintenanceMileage != null ? `Próximo control a ${formatKm(item.nextMaintenanceMileage)}` : 'Control programado'}
        {item.nextMaintenanceDate ? ` · ${formatDate(item.nextMaintenanceDate)}` : ''}
      </p>
    </div>
    <div className="alert-side">
      <span className="alert-days">Programado</span>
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
        <div className="cal-day-inner">
          <span className="cal-day-number">{date.getDate()}</span>
          {!modifiers.outside && types.length > 0 ? (
            <>
              <span className="cal-day-label">{daySummaryLabel}</span>
              <span className="cal-event-dots">
                {types.map((type) => (
                  <span
                    key={type}
                    className={`cal-event-dot ${CALENDAR_EVENT_THEME[type]?.dot || 'cal-dot--maint'}`}
                  />
                ))}
              </span>
            </>
          ) : null}
          {!modifiers.outside && dayEvents.length > 0 ? (
            <span className="cal-day-count">{dayEvents.length}</span>
          ) : null}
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
    <div className="panel calendar-panel">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">Calendario de registros</h2>
          <p className="panel-subtitle">
            {format(month, 'MMMM yyyy', { locale: es })} · {sortedMonthEvents.length} registro{sortedMonthEvents.length === 1 ? '' : 's'} en {monthEventDays} día{monthEventDays === 1 ? '' : 's'} con actividad
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(CALENDAR_EVENT_THEME).map(([label, theme]) => (
            <span key={label} className={`chip ${theme.chip}`}>
              <span className={`cal-event-dot ${theme.dot}`} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="calendar-layout">
        <div className="calendar-surface">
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
              soatEvent: 'cal-soat-event',
              tmEvent: 'cal-tm-event',
              maintenanceEvent: 'cal-maint-event',
            }}
            className="cal-root"
            classNames={{
              root: 'cal-root',
              months: 'cal-months',
              month: 'cal-month',
              month_caption: 'cal-caption',
              caption_label: 'cal-caption-label',
              nav: 'cal-nav',
              button_previous: 'cal-nav-btn cal-prev',
              button_next: 'cal-nav-btn cal-next',
              chevron: 'cal-chevron',
              month_grid: 'cal-grid',
              weekdays: 'cal-weekdays',
              weekday: 'cal-weekday',
              week: 'cal-week',
              day: 'cal-day',
              day_button: 'cal-day-btn',
              selected: 'cal-selected',
              today: 'cal-today',
              outside: 'cal-outside',
              disabled: 'cal-disabled',
            }}
            components={{ DayButton: CalendarDayButton }}
          />
        </div>

        <div className="calendar-side">
          <div className="cal-summary-card">
            <p className="cal-summary-label">Fecha seleccionada</p>
            <p className="cal-summary-date">{format(selectedDate, "d 'de' MMMM, yyyy", { locale: es })}</p>
            {selectedTypes.length > 0 ? (
              <div className="cal-summary-chips">
                {selectedTypes.map((type) => {
                  const theme = CALENDAR_EVENT_THEME[type] || CALENDAR_EVENT_THEME.Mantenimiento;
                  return <span key={type} className={`chip ${theme.chip}`}>{type}</span>;
                })}
              </div>
            ) : null}
            <p className="cal-summary-text">
              {selectedEvents.length > 0
                ? `${selectedEvents.length} registro${selectedEvents.length === 1 ? '' : 's'} para este día. ${selectedEvents[0].title} · ${selectedEvents[0].plate}${selectedEvents.length > 1 ? ` y ${selectedEvents.length - 1} más` : ''}.`
                : 'Sin registros para esta fecha. Elige otro día del calendario.'}
            </p>
          </div>

          <div className="cal-month-list">
            <div className="cal-month-list-head">
              <span className="cal-month-list-title">Registros del mes</span>
              <span className="chip chip--neutral">{sortedMonthEvents.length} eventos</span>
            </div>
            <div className="cal-event-list">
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
                      className="cal-event-item"
                      style={isSelected ? { borderColor: 'var(--forest)' } : undefined}
                    >
                      <span className="cal-event-item-main">
                        <span className="cal-event-item-date">
                          {format(event.dateObj, "d 'de' MMM", { locale: es })} · {event.plate}
                        </span>
                        <span className="cal-event-item-title">{event.title}</span>
                      </span>
                      <span className={`cal-event-dot ${theme.dot}`} />
                    </button>
                  );
                })
              ) : (
                <p className="empty-inline">Este mes no tiene registros. Navega a otro mes para inspeccionar SOAT, RTM y mantenimiento.</p>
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
    archivedMotorcycles: 0,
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
        const [allMotorcycles, allSoatRecords, allTmRecords, allMaintenanceRecords] = await Promise.all([
          fetchMotorcycles({ includeArchived: true }),
          fetchSoatRecords(),
          fetchTechnicalReviewRecords(),
          fetchMaintenanceRecords(),
        ]);

        const activeMotorcycles = allMotorcycles.filter((moto) => !moto.isArchived);
        const activePlates = new Set(activeMotorcycles.map((moto) => moto.plate));
        const soatRecords = allSoatRecords.filter((record) => activePlates.has(record.motorcyclePlate));
        const tmRecords = allTmRecords.filter((record) => activePlates.has(record.motorcyclePlate));
        const maintenanceRecords = allMaintenanceRecords.filter((record) => activePlates.has(record.motorcyclePlate));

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
          .filter((record) => (record.nextMaintenanceMileage != null || record.nextMaintenanceDate) && !record.nextMaintenanceCompleted)
          .sort((a, b) => {
            const dateA = a.nextMaintenanceDate ? new Date(a.nextMaintenanceDate).getTime() : Number.POSITIVE_INFINITY;
            const dateB = b.nextMaintenanceDate ? new Date(b.nextMaintenanceDate).getTime() : Number.POSITIVE_INFINITY;
            if (dateA !== dateB) return dateA - dateB;
            return (a.nextMaintenanceMileage ?? Number.POSITIVE_INFINITY) - (b.nextMaintenanceMileage ?? Number.POSITIVE_INFINITY);
          })
          .slice(0, 4)
          .map((record) => ({
            id: record.id,
            plate: record.motorcyclePlate,
            maintenanceType: record.maintenanceType,
            nextMaintenanceMileage: record.nextMaintenanceMileage,
            nextMaintenanceDate: record.nextMaintenanceDate,
          }));

        const alerts = [
          ...soatMetas.map((record) => ({
            id: record.id,
            kind: 'SOAT',
            plate: record.motorcyclePlate,
            date: record.expiryDate,
            meta: record.meta,
          })),
          ...tmMetas.map((record) => ({
            id: record.id,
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
          motorcycles: activeMotorcycles.length,
          archivedMotorcycles: allMotorcycles.length - activeMotorcycles.length,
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
      <div className="page">
        <div className="space-y-3">
          <div className="skeleton h-10 w-64" />
          <div className="skeleton h-4 w-96 max-w-full" />
        </div>
        <div className="kpi-strip">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="kpi-item">
              <div className="skeleton h-10 w-10 rounded-[10px]" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-20" />
                <div className="skeleton h-7 w-12" />
                <div className="skeleton h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
        <div className="dashboard-top">
          <div className="skeleton h-48 w-full rounded-[18px]" />
          <div className="skeleton h-48 w-full rounded-[18px]" />
        </div>
        <div className="skeleton h-56 w-full rounded-[18px]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-panel">
        <div className="state-icon state-icon--red">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="state-title">No se pudo cargar el panel</h1>
        <p className="state-text">{error}</p>
      </div>
    );
  }

  const maxTypeCount = Math.max(1, ...stats.maintenanceByType.map((item) => item.value));
  const totalAlerts = stats.alerts.length + stats.maintenanceAlerts.length;

  return (
    <div className="page">
      <PageHeader
        icon={Activity}
        tone="forest"
        title="Panel de Control"
        description="Una vista clara de tu flota, tus documentos y el pulso de mantenimiento de cada moto."
        countLabel={`${stats.motorcycles} moto${stats.motorcycles === 1 ? '' : 's'} activa${stats.motorcycles === 1 ? '' : 's'}${stats.archivedMotorcycles ? ` · ${stats.archivedMotorcycles} archivada${stats.archivedMotorcycles === 1 ? '' : 's'}` : ''}`}
        action={(
          <Link to="/motorcycles/new" className="btn btn-primary btn--blue">
            <Plus className="h-4 w-4" />
            Agregar moto
          </Link>
        )}
      />

      <div className="kpi-strip">
        <KpiItem
          icon={Bike}
          label="Motocicletas"
          value={stats.motorcycles}
          tone="blue"
          helper={stats.archivedMotorcycles
            ? `${stats.archivedMotorcycles} archivada${stats.archivedMotorcycles === 1 ? '' : 's'}`
            : 'En tu garaje'}
        />
        <KpiItem icon={ShieldCheck} label="SOAT vigentes" value={stats.soatActive} tone="green" helper={`${stats.soatExpired} vencido${stats.soatExpired === 1 ? '' : 's'}`} />
        <KpiItem icon={ClipboardCheck} label="Revisión T-M vigente" value={stats.tmActive} tone="purple" helper={`${stats.tmExpired} vencida${stats.tmExpired === 1 ? '' : 's'}`} />
        <KpiItem icon={Wrench} label="Mantenimientos" value={stats.maintenanceCount} tone="orange" helper="Servicios documentados" />
      </div>

      <div className="dashboard-top">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Salud documental</h2>
              <p className="panel-subtitle">Qué porcentaje de tu flota está al día con cada documento.</p>
            </div>
            <span className="chip chip--neutral">SOAT y RTM</span>
          </div>
          <div className="health-list">
            <HealthRow label="SOAT" icon={ShieldCheck} active={stats.soatActive} expired={stats.soatExpired} />
            <HealthRow label="Revisión técnico-mecánica" icon={ClipboardCheck} active={stats.tmActive} expired={stats.tmExpired} />
          </div>
        </div>

        <div className="panel bars-panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Mantenimientos por tipo</h2>
              <p className="panel-subtitle">Los servicios que más registras en tus motos.</p>
            </div>
          </div>
          <div className="bars-list">
            {stats.maintenanceByType.length > 0 ? (
              stats.maintenanceByType.map((item) => (
                <div className="bar-row" key={item.name}>
                  <span className="bar-label" title={item.name}>{item.name}</span>
                  <span className="bar-track">
                    <span className="bar-fill" style={{ width: `${(item.value / maxTypeCount) * 100}%` }} />
                  </span>
                  <span className="bar-value">{item.value}</span>
                </div>
              ))
            ) : (
              <p className="empty-inline">Aún no hay mantenimientos registrados.</p>
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Centro de alertas</h2>
            <p className="panel-subtitle">Vencimientos documentales en los próximos 30 días y próximos controles de taller.</p>
          </div>
          <span className={`chip ${totalAlerts > 0 ? 'chip--amber' : 'chip--green'}`}>
            {totalAlerts > 0 ? `${totalAlerts} pendiente${totalAlerts === 1 ? '' : 's'}` : 'Todo al día'}
          </span>
        </div>
        <div className="alerts-grid">
          <div className="alert-group">
            <p className="alert-group-title">
              <AlertTriangle className="h-4 w-4 text-[var(--amber)]" />
              Documentos
            </p>
            {stats.alerts.length > 0 ? (
              stats.alerts.map((item) => <DocAlertRow key={`${item.kind}-${item.plate}-${item.date}`} item={item} />)
            ) : (
              <p className="empty-inline">No hay documentos próximos a vencer. Todo en orden.</p>
            )}
          </div>
          <div className="alert-group">
            <p className="alert-group-title">
              <Wrench className="h-4 w-4 text-[var(--orange)]" />
              Mantenimiento
            </p>
            {stats.maintenanceAlerts.length > 0 ? (
              stats.maintenanceAlerts.map((item) => (
                <MaintenanceAlertRow key={`${item.id}-${item.nextMaintenanceMileage}-${item.nextMaintenanceDate}`} item={item} />
              ))
            ) : (
              <p className="empty-inline">No hay controles de mantenimiento pendientes.</p>
            )}
          </div>
        </div>
      </div>

      <DashboardCalendarCard events={stats.calendarEvents} />

      <section aria-labelledby="quick-access-title">
        <div className="mb-2.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="quick-access-title" className="panel-title">Acceso rápido</h2>
            <p className="panel-subtitle">Los módulos que usas todos los días, a un clic.</p>
          </div>
          <span className="count-pill">
            <Gauge className="h-3.5 w-3.5" />
            Gestión diaria
          </span>
        </div>
        <div className="quick-links">
          <Link to="/motorcycles" className="quick-link">
            <span className="quick-link-icon quick-link-icon--blue"><Bike className="h-[18px] w-[18px]" /></span>
            <span className="quick-link-copy">
              <span className="quick-link-title">Motos</span>
              <span className="quick-link-subtitle">Ficha y estado de cada moto</span>
            </span>
            <ArrowRight className="quick-link-arrow h-4 w-4" />
          </Link>
          <Link to="/soat" className="quick-link">
            <span className="quick-link-icon quick-link-icon--green"><ShieldCheck className="h-[18px] w-[18px]" /></span>
            <span className="quick-link-copy">
              <span className="quick-link-title">SOAT</span>
              <span className="quick-link-subtitle">Pólizas y vencimientos</span>
            </span>
            <ArrowRight className="quick-link-arrow h-4 w-4" />
          </Link>
          <Link to="/technical-review" className="quick-link">
            <span className="quick-link-icon quick-link-icon--purple"><ClipboardCheck className="h-[18px] w-[18px]" /></span>
            <span className="quick-link-copy">
              <span className="quick-link-title">Revisión T-M</span>
              <span className="quick-link-subtitle">Inspección técnico-mecánica</span>
            </span>
            <ArrowRight className="quick-link-arrow h-4 w-4" />
          </Link>
          <Link to="/maintenance" className="quick-link">
            <span className="quick-link-icon quick-link-icon--orange"><Wrench className="h-[18px] w-[18px]" /></span>
            <span className="quick-link-copy">
              <span className="quick-link-title">Mantenimiento</span>
              <span className="quick-link-subtitle">Servicios, costos y controles</span>
            </span>
            <ArrowRight className="quick-link-arrow h-4 w-4" />
          </Link>
          <Link to="/taxes" className="quick-link">
            <span className="quick-link-icon quick-link-icon--rose"><Landmark className="h-[18px] w-[18px]" /></span>
            <span className="quick-link-copy">
              <span className="quick-link-title">Impuestos</span>
              <span className="quick-link-subtitle">Departamental y municipal por año</span>
            </span>
            <ArrowRight className="quick-link-arrow h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
