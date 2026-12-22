import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Bike, LockKeyhole, Mail, Moon, ShieldCheck, Sun, Wrench } from 'lucide-react';
import { loginUser } from '../../services/auth';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../context/AuthContext';

const FEATURES = [
  { icon: ShieldCheck, text: 'SOAT y revisión técnico-mecánica bajo control.' },
  { icon: Wrench, text: 'Mantenimientos, costos y próximos controles en un solo lugar.' },
  { icon: Bike, text: 'Cada moto con su ficha, foto e historial completo.' },
];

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
    <div className="login-page">
      <div className="login-shell">
        <section className="login-brand-panel" aria-label="MotoLog">
          <img
            src={`${process.env.PUBLIC_URL}/motolog-logo-dark.svg`}
            alt="MotoLog"
            className="login-brand-logo"
          />
          <div>
            <h1 className="login-brand-title">
              Tu moto al día. <em>Sin hojas de cálculo.</em>
            </h1>
            <p className="login-brand-text">
              Documentos, mantenimiento e historial de cada motocicleta, ordenados como una bitácora de taller.
            </p>
          </div>
          <div className="login-features">
            {FEATURES.map(({ icon: Icon, text }) => (
              <div className="login-feature" key={text}>
                <span className="login-feature-icon">
                  <Icon className="h-4 w-4" strokeWidth={1.9} />
                </span>
                {text}
              </div>
            ))}
          </div>
        </section>

        <section className="login-form-panel" aria-label="Inicio de sesión">
          <div className="login-topline">
            <div className="login-mobile-brand">
              <img src={`${process.env.PUBLIC_URL}/motolog-icono.svg`} alt="" />
              <span className="text-xl font-bold tracking-tight">MotoLog</span>
            </div>
            <button type="button" onClick={toggleTheme} className="login-theme-btn" aria-label="Cambiar tema">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {isDark ? 'Modo claro' : 'Modo oscuro'}
            </button>
          </div>

          <div>
            <h2 className="login-title">Bienvenido de vuelta</h2>
            <p className="login-subtitle">
              Ingresa con tus credenciales para abrir el panel de tu moto.
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="email">Correo electrónico</label>
              <div className="input-wrap">
                <Mail className="input-icon" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="input input-with-icon"
                  placeholder="tu-correo@ejemplo.com"
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="password">Contraseña</label>
              <div className="input-wrap">
                <LockKeyhole className="input-icon" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  className="input input-with-icon"
                  placeholder="Ingresa tu contraseña"
                />
              </div>
            </div>

            {error ? (
              <div className="login-error" role="alert">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn--green w-full"
            >
              {loading ? 'Ingresando...' : 'Entrar al panel'}
              {!loading ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
          </form>

          <div className="login-note">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>El acceso está restringido para proteger los datos de tus motos, documentos y mantenimientos.</span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
