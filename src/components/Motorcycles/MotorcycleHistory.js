import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Bike,
  Calendar,
  ClipboardCheck,
  History,
  Pencil,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { fetchMotorcycleByPlate } from '../../services/motorcycles';
import { fetchSoatRecords } from '../../services/soat';
import { fetchTechnicalReviewRecords } from '../../services/technicalReview';
import { fetchMaintenanceRecords } from '../../services/maintenance';
import { getExpiryMeta, parseDateOnly } from '../../utils/expiry';
import { formatCurrency, formatDate, formatKm } from '../../utils/format';
import { EmptyState, ErrorState } from '../ui/Primitives';
import { SkeletonBox } from '../ui/Skeleton';

const STATUS_CHIP = {
  expired: 'chip--red',
  urgent: 'chip--amber',
  warning: 'chip--amber',
  healthy: 'chip--green',
  unknown: 'chip--neutral',
};

const TONE_ICON = {
  green: { className: 'timeline-marker--green', Icon: ShieldCheck },
  purple: { className: 'timeline-marker--purple', Icon: ClipboardCheck },
  orange: { className: 'timeline-marker--orange', Icon: Wrench },
};

const MotorcycleHistory = () => {
  const { plate } = useParams();
  const navigate = useNavigate();
  const [motorcycle, setMotorcycle] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [moto, soatRecords, tmRecords, maintenanceRecords] = await Promise.all([
        fetchMotorcycleByPlate(plate),
        fetchSoatRecords(plate),
        fetchTechnicalReviewRecords(plate),
        fetchMaintenanceRecords(plate),
      ]);

      const soatForPlate = soatRecords.filter((record) => record.motorcyclePlate === plate);
      const tmForPlate = tmRecords.filter((record) => record.motorcyclePlate === plate);
      const maintenanceForPlate = maintenanceRecords.filter((record) => record.motorcyclePlate === plate);

      const buildEvent = ({
        id,
        type,
        date,
        title,
        detail,
        route,
        tone,
        statusChip,
        statusLabel,
      }) => {
        const dateObj = parseDateOnly(date);
        return {
          id,
          type,
          date,
          dateObj,
          title,
          detail,
          route,
          tone,
          statusChip,
          statusLabel,
        };
      };

      const allEvents = [
        ...soatForPlate.map((record) => {
          const meta = getExpiryMeta({ startDate: record.issueDate, endDate: record.expiryDate });
          return buildEvent({
            id: `soat-${record.id}`,
            type: 'SOAT',
            date: record.issueDate,
            title: 'Póliza SOAT',
            detail: `Emite ${formatDate(record.issueDate)} · vence ${formatDate(record.expiryDate)}`,
            route: `/soat/edit/${record.id}`,
            tone: 'green',
            statusChip: STATUS_CHIP[meta.status] || 'chip--neutral',
            statusLabel: meta.label,
          });
        }),
        ...tmForPlate.map((record) => {
          const meta = getExpiryMeta({ startDate: record.reviewDate, endDate: record.nextReviewDate });
          return buildEvent({
            id: `tm-${record.id}`,
            type: 'Revisión T-M',
            date: record.reviewDate,
            title: 'Revisión técnico-mecánica',
            detail: `Revisada el ${formatDate(record.reviewDate)} · próxima ${formatDate(record.nextReviewDate)}`,
            route: `/technical-review/edit/${record.id}`,
            tone: 'purple',
            statusChip: STATUS_CHIP[meta.status] || 'chip--neutral',
            statusLabel: meta.label,
          });
        }),
        ...maintenanceForPlate.map((record) => buildEvent({
          id: `maintenance-${record.id}`,
          type: 'Mantenimiento',
          date: record.maintenanceDate,
          title: record.maintenanceType,
          detail: [
            record.mileage != null ? formatKm(record.mileage) : null,
            record.cost != null ? formatCurrency(record.cost) : null,
            record.nextMaintenanceMileage != null || record.nextMaintenanceDate
              ? `Próximo: ${[
                record.nextMaintenanceMileage != null ? formatKm(record.nextMaintenanceMileage) : null,
                record.nextMaintenanceDate ? formatDate(record.nextMaintenanceDate) : null,
              ].filter(Boolean).join(' / ')}${record.nextMaintenanceCompleted ? ' (realizado)' : ''}`
              : null,
          ].filter(Boolean).join(' · ') || 'Servicio registrado',
          route: `/maintenance/edit/${record.id}`,
          tone: 'orange',
          statusChip: record.nextMaintenanceCompleted ? 'chip--green' : 'chip--blue',
          statusLabel: record.nextMaintenanceCompleted ? 'Control realizado' : 'Registrado',
        })),
      ];

      allEvents.sort((a, b) => (b.dateObj?.getTime() || 0) - (a.dateObj?.getTime() || 0));

      setMotorcycle(moto);
      setEvents(allEvents);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plate]);

  if (loading) {
    return (
      <div className="page">
        <SkeletonBox className="h-4 w-32 rounded-md" />
        <SkeletonBox className="h-24 w-full rounded-[12px]" />
        <div className="history-columns">
          <div className="skeleton h-96 w-full rounded-[18px]" />
          <div className="skeleton h-52 w-full rounded-[18px]" />
        </div>
      </div>
    );
  }

  if (error || !motorcycle) {
    return (
      <div className="page">
        <button type="button" onClick={() => navigate('/motorcycles')} className="back-link">
          <ArrowLeft className="h-4 w-4" />
          Volver a mis motos
        </button>
        <ErrorState
          title="No se pudo cargar el historial"
          message={error || 'La motocicleta no existe o fue eliminada.'}
          onRetry={loadData}
        />
      </div>
    );
  }

  const archived = Boolean(motorcycle.isArchived);
  const counts = events.reduce((accumulator, event) => {
    accumulator[event.type] = (accumulator[event.type] || 0) + 1;
    return accumulator;
  }, {});

  return (
    <div className="page">
      <button type="button" onClick={() => navigate('/motorcycles')} className="back-link">
        <ArrowLeft className="h-4 w-4" />
        Volver a mis motos
      </button>

      <div className="history-hero">
        {motorcycle.photoUrl ? (
          <img
            src={motorcycle.photoUrl}
            alt={`${motorcycle.brand} ${motorcycle.model}`}
            decoding="async"
            className="h-14 w-14 rounded-[12px] border border-[var(--line)] object-cover"
          />
        ) : (
          <span className="history-hero-icon">
            <Bike className="h-6 w-6" />
          </span>
        )}
        <div className="history-hero-copy">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="history-hero-title">{motorcycle.brand} {motorcycle.model}</h1>
            {archived ? (
              <span className="chip chip--neutral">
                <Archive className="h-3.5 w-3.5" />
                Archivada
              </span>
            ) : null}
          </div>
          <p className="history-hero-sub">
            Placa <strong>{motorcycle.plate}</strong> · Color: {motorcycle.color || 'No registrado'}
          </p>
        </div>
        {!archived ? (
          <Link to={`/motorcycles/edit/${encodeURIComponent(motorcycle.plate)}`} className="btn btn-secondary btn-sm">
            <Pencil className="h-4 w-4" />
            Editar moto
          </Link>
        ) : (
          <Link to="/motorcycles" className="btn btn-secondary btn-sm">
            <ArrowLeft className="h-4 w-4" />
            Ver en Motos
          </Link>
        )}
      </div>

      <div className="history-columns">
        <section className="panel" aria-label="Línea de tiempo de registros">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Historial de registros</h2>
              <p className="panel-subtitle">
                {archived
                  ? 'Moto archivada: su historial se conserva. Reactívala desde Motos para volver a la flota activa.'
                  : 'SOAT, revisiones y mantenimientos de esta moto, del más reciente al más antiguo.'}
              </p>
            </div>
            <span className="count-pill">{events.length} registro{events.length === 1 ? '' : 's'}</span>
          </div>
          {events.length > 0 ? (
            <div className="timeline">
              {events.map((event) => {
                const tone = TONE_ICON[event.tone] || TONE_ICON.green;
                const Icon = tone.Icon;
                return (
                  <div key={event.id} className="timeline-item">
                    <span className={`timeline-marker ${tone.className}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="timeline-copy">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="timeline-title">{event.title}</span>
                        <span className={`chip ${event.statusChip}`}>{event.statusLabel}</span>
                      </div>
                      <p className="timeline-meta">{event.detail}</p>
                      <p className="timeline-meta">
                        <Calendar className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />
                        {formatDate(event.date)}
                      </p>
                    </div>
                    <Link to={event.route} className="btn btn-secondary btn-sm">
                      Editar
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-5 pb-6">
              <EmptyState
                icon={History}
                title="Esta moto aún no tiene registros"
                description="Cuando agregues SOAT, revisión técnico-mecánica o mantenimientos, aparecerán aquí en orden cronológico."
                action={!archived ? (
                  <Link to="/maintenance/new" className="btn btn-primary btn--orange">
                    Registrar mantenimiento
                  </Link>
                ) : null}
              />
            </div>
          )}
        </section>

        <aside className="history-side">
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Resumen</h2>
                <p className="panel-subtitle">Registros asociados a esta moto.</p>
              </div>
            </div>
            <div className="panel-body">
              <div className="history-count-row">
                <span className="inline-flex items-center gap-2 text-[var(--ink-2)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--green)]" />
                  SOAT
                </span>
                <strong>{counts.SOAT || 0}</strong>
              </div>
              <div className="history-count-row">
                <span className="inline-flex items-center gap-2 text-[var(--ink-2)]">
                  <ClipboardCheck className="h-4 w-4 text-[var(--purple)]" />
                  Revisiones T-M
                </span>
                <strong>{counts['Revisión T-M'] || 0}</strong>
              </div>
              <div className="history-count-row">
                <span className="inline-flex items-center gap-2 text-[var(--ink-2)]">
                  <Wrench className="h-4 w-4 text-[var(--orange)]" />
                  Mantenimientos
                </span>
                <strong>{counts.Mantenimiento || 0}</strong>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default MotorcycleHistory;
