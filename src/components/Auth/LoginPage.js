import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { loginUser } from '../../services/auth';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { login, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || '/';
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await loginUser(form);
      login({
        token: response.token,
        expiration: response.expiration,
        email: form.email,
      });

      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(err.message || 'No fue posible iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 md:px-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(249,115,22,0.18),_transparent_26%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.14),_transparent_30%)]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="module-hero hidden lg:block">
            <div className="module-hero-inner min-h-[620px] items-end">
              <div className="space-y-6">
                <span className="module-kicker">
                  <ShieldCheck className="h-4 w-4" />
                  Acceso protegido
                </span>
                <div className="space-y-4">
                  <h1 className="max-w-xl text-4xl font-bold tracking-tight xl:text-5xl">Tu centro privado para motos, documentos y mantenimientos.</h1>
                  <p className="max-w-xl text-base text-slate-300 xl:text-lg">
                    MotoLog ahora protege la información sensible de tus vehículos con autenticación centralizada y una experiencia visual consistente con el resto del sistema.
                  </p>
                </div>
                <div className="grid max-w-2xl gap-4 sm:grid-cols-3">
                  <div className="rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                    <p className="text-sm font-semibold text-white">Documentos</p>
                    <p className="mt-2 text-sm text-slate-300">SOAT, técnico-mecánica y soportes centralizados.</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                    <p className="text-sm font-semibold text-white">Historial</p>
                    <p className="mt-2 text-sm text-slate-300">Consulta mantenimiento y alertas desde un panel privado.</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                    <p className="text-sm font-semibold text-white">Control</p>
                    <p className="mt-2 text-sm text-slate-300">Acceso solo para usuarios con credenciales activas.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="module-form-shell p-6 md:p-8">
            <div className="flex h-full flex-col justify-between gap-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-slate-900 px-3 py-2 shadow-sm">
                    <img src={`${process.env.PUBLIC_URL}/motolog-logo-dark.svg`} alt="MotoLog" className="h-7" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">MotoLog</p>
                    <p className="text-xs text-slate-500">Ingreso seguro al panel</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {isDark ? 'Modo claro' : 'Modo oscuro'}
                </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="module-kicker border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <LockKeyhole className="h-4 w-4" />
                    Iniciar sesión
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Bienvenido de vuelta</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Ingresa con tus credenciales para administrar la información protegida de tus motos.</p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit}>
                  <div>
                    <label className="module-label" htmlFor="email">Correo electrónico</label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        className="module-input-with-icon"
                        placeholder="tu-correo@ejemplo.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="module-label" htmlFor="password">Contraseña</label>
                    <div className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={form.password}
                        onChange={handleChange}
                        className="module-input-with-icon"
                        placeholder="Ingresa tu contraseña"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="module-action-primary w-full bg-slate-900 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    {loading ? 'Ingresando...' : 'Entrar al panel'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                  </button>
                </form>
              </div>

              <div className="rounded-3xl bg-slate-50 px-4 py-4 text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                El acceso está restringido para proteger datos de motocicletas, documentos y mantenimientos registrados.
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
