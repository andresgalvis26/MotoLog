import React from 'react';
import { HeartPulse, Wrench, ShieldCheck, Bike } from 'lucide-react';

function Footer() {
  return (
    <footer className="mt-10 px-4 pb-6">
      <div className="container mx-auto">
        <div className="glass-panel overflow-hidden">
          <div className="grid gap-6 px-5 py-6 md:grid-cols-[1.1fr_0.9fr] md:px-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-slate-900 p-3 text-white">
                  <Bike className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">MotoLog</p>
                  <p className="text-sm text-slate-500">Tu bitacora visual para flota, documentos y mantenimiento.</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="soft-chip bg-blue-50 text-blue-700"><Bike className="mr-1 h-3.5 w-3.5" />Flota</span>
                <span className="soft-chip bg-green-50 text-green-700"><ShieldCheck className="mr-1 h-3.5 w-3.5" />SOAT</span>
                <span className="soft-chip bg-orange-50 text-orange-700"><Wrench className="mr-1 h-3.5 w-3.5" />Taller</span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 md:items-end">
              <div className="flex items-center gap-3">
                <span className="soft-chip bg-slate-900 text-white dark:bg-white dark:text-slate-900">v1.0</span>
                <p className="inline-flex items-center gap-2 text-sm text-slate-500">
                  <HeartPulse className="h-4 w-4 text-rose-500" />
                  Desarrollado por <span className="font-semibold text-slate-800">Andrés Galvis</span>
                </p>
              </div>
              <p className="text-xs text-slate-400">
                &copy; {new Date().getFullYear()} MotoLog. Hecho para llevar el control de cada moto con más claridad.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
