<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./public/motolog-logo-dark.svg">
  <img alt="MotoLog" src="./public/motolog-logo-completo.svg" width="360">
</picture>

**MotoLog** es una aplicación web progresiva (PWA) para el registro y control del mantenimiento de motocicletas. Permite gestionar la información de tus motos, el SOAT, la revisión técnico-mecánica y los registros de mantenimiento, todo en un solo lugar con una interfaz moderna, responsiva y con soporte para modo oscuro.

---

## ✨ Características

| Funcionalidad | Descripción |
|---|---|
| **Gestión de motos** | CRUD completo: registrar, editar, listar y eliminar motocicletas con foto |
| **Archivar motos** | Oculta una moto de la flota activa sin borrar sus documentos ni historial; se puede reactivar cuando quieras |
| **Impuestos** | Registro anual del impuesto departamental y municipal por motocicleta, agrupado por año, con fecha de pago y comprobante en R2 |
| **Control SOAT** | Registro de pólizas con fechas de emisión y vencimiento, alerta de expiración |
| **Revisión técnico-mecánica** | Seguimiento de fechas de revisión y próxima revisión |
| **Historial de mantenimiento** | Registro de tipo, kilometraje, costo, descripción y próximo control con estado pendiente/realizado |
| **Subida de archivos** | Adjunta documentos (fotos, PDFs) a cada registro mediante FormData |
| **Autenticación** | Inicio de sesión con JWT y protección de rutas privadas |
| **Almacenamiento local** | Los archivos se guardan en el sistema de archivos del servidor (`wwwroot/uploads/`) |
| **Modo oscuro** | Alternancia entre tema claro y oscuro con persistencia en localStorage |
| **Diseño responsivo** | Adaptado a dispositivos móviles, tablets y escritorio |
| **Alertas visuales** | Notificaciones con SweetAlert2 para acciones del usuario |

---

## 🛠 Tecnologías

| Tecnología | Versión | Propósito |
|---|---|---|
| [React](https://react.dev/) | 19.x | Librería de interfaz de usuario |
| [React Router](https://reactrouter.com/) | 7.x | Enrutamiento SPA |
| [Tailwind CSS](https://tailwindcss.com/) | 3.x | Estilos utilitarios |
| [Recharts](https://recharts.org/) | 3.x | Gráficos y estadísticas |
| [SweetAlert2](https://sweetalert2.github.io/) | 11.x | Alertas y diálogos |
| [Lucide React](https://lucide.dev/) | 1.x | Iconos SVG |
| [Create React App](https://create-react-app.dev/) | 5.x | Toolchain y bundler |
| [PostCSS](https://postcss.org/) + [Autoprefixer](https://github.com/postcss/autoprefixer) | — | Procesamiento CSS |

### Backend

| Tecnología | Propósito |
|---|---|
| ASP.NET Web API | API RESTful |
| Entity Framework Core | ORM |
| FileService | Subida y gestión de archivos en sistema local |
| PostgreSQL (NeonDB) | Base de datos |

> Consulta el [esquema de base de datos](./docs/database-schema.md) para más detalles.
> El código del backend está en el proyecto [FelipeOS.API](https://github.com/tu-usuario/FelipeOS.API).

---

## 📁 Estructura del proyecto

```
MotoLog/
├── public/                      # Archivos estáticos (favicon, logo, manifest)
│   ├── index.html
│   ├── manifest.json
│   ├── motolog-logo-completo.svg
│   ├── motolog-icono.svg
│   └── motolog-logo-dark.svg
├── src/
│   ├── components/              # Componentes de React
│   │   ├── ui/                  # Componentes genéricos (Skeleton)
│   │   ├── Auth/                # Login y protección de rutas
│   │   ├── Home.js              # Página principal
│   │   ├── Navbar.js            # Barra de navegación
│   │   ├── Footer.js            # Pie de página
│   │   ├── Motorcycles/         # CRUD de motocicletas
│   │   ├── SOAT/                # CRUD de SOAT
│   │   ├── TechnicalReview/     # CRUD de revisión técnico-mecánica
│   │   └── Maintenance/         # CRUD de mantenimiento
│   ├── context/
│   │   └── AuthContext.js       # Sesión JWT y persistencia local
│   ├── hooks/                   # Custom hooks
│   │   └── useTheme.js          # Hook de modo oscuro
│   ├── services/                # Capa API
│   │   ├── api.js               # Cliente HTTP (JSON + FormData uploads)
│   │   ├── auth.js              # Login contra backend
│   │   ├── motorcycles.js
│   │   ├── soat.js
│   │   ├── technicalReview.js
│   │   └── maintenance.js
│   ├── utils/                   # Utilidades
│   │   ├── expiry.js            # Cálculo de vencimientos
│   │   └── localStorage.js      # Helpers de almacenamiento local
│   ├── App.js                   # Componente raíz y rutas
│   ├── App.css
│   ├── index.js                 # Punto de entrada
│   └── index.css                # Estilos globales (Tailwind)
├── .env.development             # Variables de entorno (desarrollo)
├── .env.production              # Variables de entorno (producción)
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── docs/                         # Documentación técnica
    ├── database-schema.md        # Esquema de base de datos
    ├── assets-guide.md           # Guía de assets del logo
    └── add-field-backend-guide.md # Guía para agregar campos al backend
```

---

## 🚀 Requisitos previos

- **Node.js** 18.x o superior
- **npm** 9.x o superior
- **Backend** FelipeOS.API corriendo (ver README del backend)

---

## ⚙️ Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/motolog.git
cd motolog
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

El proyecto incluye dos archivos de entorno:

- `.env.development` — variables para desarrollo local
- `.env.production` — variables para producción

```bash
# .env.development (por defecto)
REACT_APP_API_URL=http://localhost:5180/api

# .env.production
REACT_APP_API_URL=https://felipeos-api.runasp.net/api
```

### 4. Iniciar en modo desarrollo

```bash
npm start
```

La aplicación se abrirá automáticamente en [http://localhost:3000](http://localhost:3000).  
El servidor de desarrollo recarga en caliente ante cualquier cambio y muestra errores de lint en la consola.

### 5. Ejecutar tests

```bash
npm test
```

Inicia el corredor de tests en modo interactivo (watch).  
Integrado con **Jest** y **React Testing Library**.

> Actualmente `src/App.test.js` sigue siendo el scaffold por defecto de Create React App y no valida el flujo real de MotoLog. Para verificar cambios funcionales, usa preferiblemente `npm run build`.

### 6. Generar build de producción

```bash
npm run build
```

Genera los archivos optimizados en la carpeta `build/`, listos para desplegar.

---

## 🌐 Variables de entorno

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `REACT_APP_API_URL` | URL base de la API REST | `http://localhost:5180/api` |

> Las variables de entorno se cargan automáticamente según el entorno (`development` o `production`).

---

## 📜 Scripts disponibles

| Script | Comando | Descripción |
|---|---|---|
| `start` | `npm start` | Inicia servidor de desarrollo en :3000 |
| `build` | `npm run build` | Genera build de producción en `build/` |
| `test` | `npm test` | Ejecuta tests en modo interactivo |
| `eject` | `npm run eject` | Expone la configuración de CRA (irreversible) |

---

## 🔐 Autenticación y acceso

MotoLog ya no expone el panel principal de forma pública.

- La ruta pública principal es `/login`
- El resto de páginas se montan dentro de `ProtectedRoute`
- La sesión se guarda en `localStorage` bajo la clave `motolog-auth`
- `src/services/api.js` adjunta automáticamente `Authorization: Bearer ...`
- El frontend espera que `POST /api/auth/login` devuelva `token` y `expiration`

---

## 🧭 Rutas de la aplicación

| Ruta | Componente | Descripción |
|---|---|---|
| `/login` | `LoginPage` | Pantalla pública de inicio de sesión |
| `/` | `Home` | Dashboard privado con resumen |
| `/motorcycles` | `MotorcycleList` | Listado de motocicletas |
| `/motorcycles/new` | `MotorcycleForm` | Registrar nueva moto |
| `/motorcycles/edit/:plate` | `MotorcycleForm` | Editar moto por placa |
| `/motorcycles/:plate/history` | `MotorcycleHistory` | Historial cronológico de la moto |
| `/soat` | `SOATHistory` | Historial de SOAT |
| `/soat/new` | `SOATForm` | Registrar nuevo SOAT |
| `/soat/edit/:id` | `SOATForm` | Editar registro SOAT |
| `/technical-review` | `TechnicalReviewHistory` | Historial de revisiones |
| `/technical-review/new` | `TechnicalReviewForm` | Nueva revisión |
| `/technical-review/edit/:id` | `TechnicalReviewForm` | Editar revisión |
| `/maintenance` | `MaintenanceHistory` | Historial de mantenimiento |
| `/maintenance/new` | `MaintenanceForm` | Nuevo mantenimiento |
| `/maintenance/edit/:id` | `MaintenanceForm` | Editar mantenimiento |
| `/taxes` | `TaxHistory` | Impuestos agrupados por año |
| `/taxes/new` | `TaxForm` | Registrar impuestos de una moto |
| `/taxes/edit/:id` | `TaxForm` | Editar registro de impuestos |

---

## 📁 Subida de archivos — Flujo de datos

El sistema de archivos funciona con **multipart/form-data** (FormData), no con base64 incrustado en JSON:

```
Usuario selecciona archivo
  → React almacena el File object en estado
  → Al enviar el formulario, se construye un FormData con los campos + archivo
  → Se envía como multipart/form-data a la API
  → El backend (FileService) guarda el archivo en wwwroot/uploads/{entidad}/
  → La BD almacena solo la ruta relativa (ej: /uploads/soat/uuid.pdf)
  → La API devuelve la URL absoluta (ej: http://localhost:5180/uploads/soat/uuid.pdf)
  → El frontend muestra la imagen en modal o abre el archivo desde esa URL
```

### Entidades con archivos

| Entidad | Subcarpeta en `uploads/` | Tipo de archivo | Límite |
|---|---|---|---|
| Motorcycles | `motorcycles/{plate}/` | Imágenes (`image/*`) | 5 MB |
| SOAT | `soat/` | PDF o imágenes (`.pdf, image/*`) | 5 MB |
| Technical Review | `technical-review/` | PDF o imágenes (`.pdf, image/*`) | 5 MB |
| Maintenance | `maintenance/` | PDF o imágenes (`.pdf, image/*`) | 5 MB |

Las vistas históricas de SOAT, revisión técnico-mecánica y mantenimiento usan un modal de vista previa para imágenes y dejan un botón de apertura externa como fallback para archivos no previsualizables.

---

## 🛠 Reglas de mantenimiento

- `nextMaintenanceMileage` define si existe un próximo control programado.
- `nextMaintenanceCompleted` indica si ese próximo control ya fue atendido.
- Si no hay próximo kilometraje, el estado debe considerarse no programado.
- El dashboard y los filtros de mantenimiento deben ignorar controles ya marcados como realizados.
- Los historiales globales (SOAT, revisión T-M, mantenimiento e impuestos) ocultan por defecto los registros de motos archivadas; se pueden mostrar con el botón "Mostrar archivadas" y siguen disponibles en el historial de cada moto.

---

## 🗄 Backend

MotoLog consume una **API RESTful** construida con **ASP.NET Web API** (`.NET 10`) y conectada a una base de datos **PostgreSQL** en **NeonDB**.

El proyecto backend es **FelipeOS.API** y contiene:

- Controladores REST para cada entidad (`Motorcycles`, `SOAT`, `TechnicalReview`, `Maintenance`)
- `FileService` para gestión de archivos en `wwwroot/uploads/`
- Autenticación JWT
- Documentación Swagger
- Módulo de scraping de fútbol

Notas útiles del backend para este frontend:

- Los endpoints MotoLog están protegidos con JWT.
- Las actualizaciones de MotoLog usan `POST` con `multipart/form-data`, no `PUT`.
- El endpoint de login esperado por el frontend es `POST /api/auth/login`.

El esquema de base de datos incluye las siguientes tablas:

- `motorcycles` — Motocicletas
- `soat_records` — Registros SOAT
- `technical_review_records` — Revisiones técnico-mecánicas
- `maintenance_records` — Registros de mantenimiento

Para más detalles, consulta:
- [`docs/database-schema.md`](./docs/database-schema.md) — Esquema de la base de datos
- [`docs/assets-guide.md`](./docs/assets-guide.md) — Guía de assets del logo

---

## 🎨 Assets del logo

El proyecto incluye assets del logotipo en formato SVG listos para usar en web, PWA y stores.  
Consulta la [guía de assets](./motolog-guia-assets.md) para tamaños, colores y restricciones de uso.

---

## 📄 Licencia

Este proyecto es de uso privado. Todos los derechos reservados.
