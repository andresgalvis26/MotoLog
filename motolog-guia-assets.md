# MotoLog — Guía de assets del logo

## Archivos incluidos

| Archivo | Uso recomendado |
|---|---|
| `motolog-logo-completo.svg` | Logo completo (ícono + texto). Para pantallas de bienvenida, landing page, encabezados |
| `motolog-icono.svg` | Solo el ícono 512×512. Para app icon, favicon, notificaciones |
| `motolog-logo-dark.svg` | Variante para fondos oscuros o modo noche |

---

## Cómo exportar a PNG

### Opción 1 — Inkscape (gratis)
```
inkscape motolog-icono.svg --export-png=motolog-512.png --export-width=512
inkscape motolog-icono.svg --export-png=motolog-1024.png --export-width=1024
```

### Opción 2 — Navegador (sin instalar nada)
1. Abre el SVG en Chrome o Firefox
2. Inspecciona el elemento `<svg>`
3. Click derecho → "Capturar nodo como imagen" (Chrome DevTools)

### Opción 3 — Figma (gratis)
1. Arrastra el SVG a un proyecto de Figma
2. Selecciónalo → Export → elige tamaño y formato PNG

---

## Tamaños requeridos por plataforma

### Google Play Store (Android)
| Uso | Tamaño |
|---|---|
| App icon (alta resolución) | 512 × 512 px PNG |
| Feature graphic | 1024 × 500 px PNG |

### Apple App Store (iOS)
| Uso | Tamaño |
|---|---|
| App icon | 1024 × 1024 px PNG |

### General / web
| Uso | Tamaño |
|---|---|
| Favicon | 32 × 32 px o 64 × 64 px |
| PWA icon | 192 × 192 px y 512 × 512 px |
| Splash screen | 1080 × 1920 px (con padding) |

---

## Colores del sistema

| Nombre | Hex | Uso |
|---|---|---|
| Verde principal | `#1D9E75` | Fondo ícono, acentos, "Log" |
| Verde oscuro | `#085041` | Fondos noche, espiral |
| Verde claro | `#5DCAA5` | Modo oscuro — moto y acentos |
| Verde pálido | `#E1F5EE` | Modo oscuro — texto |
| Naranja alerta | `#F0997B` | Ítem vencido / pendiente |
| Naranja borde | `#D85A30` | Borde ítem vencido |
| Texto principal | `#2C2C2A` | "Moto" en claro |
| Texto muted | `#888780` | Tagline |

---

## Tipografía
El logo usa **Arial / Helvetica** como fallback universal. Si quieres una versión más refinada, puedes sustituirla por:
- **Inter** (gratis, Google Fonts) — muy limpia para apps
- **Plus Jakarta Sans** (gratis) — más personalidad
- **DM Sans** (gratis) — moderna y legible

---

## Restricciones de uso
- No deformar ni estirar el logo
- No cambiar los colores individualmente sin ajustar el sistema completo
- Mantener el área mínima de respiro: al menos la mitad del alto del ícono en todos los lados
- Sobre fondos de color, usar siempre la variante `dark` si el fondo es oscuro
