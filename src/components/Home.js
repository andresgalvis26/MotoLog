import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Bike, Wrench, ShieldCheck, ClipboardCheck, ArrowRight, Activity, Sparkles, ChevronRight, AlertTriangle, TimerReset } from 'lucide-react';
import { fetchMotorcycles } from '../services/motorcycles';
import { fetchSoatRecords } from '../services/soat';
import { fetchTechnicalReviewRecords } from '../services/technicalReview';
import { fetchMaintenanceRecords } from '../services/maintenance';
import { CardGridSkeleton, PageHeaderSkeleton, SkeletonBox, StatsSkeleton } from './ui/Skeleton';
import { getExpiryMeta } from '../utils/expiry';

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
