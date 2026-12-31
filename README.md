# LPPupusería — Frontend

App React 19 + Vite 8 (JavaScript) con Tailwind CSS 3.4, React Router 7, axios, `jwt-decode`, `react-icons` y SweetAlert2.

La documentación completa del proyecto (comando único con Docker, decisiones, núcleo y manual) está en el [`README.md`](../README.md) y el [`MANUAL.md`](../MANUAL.md) de la carpeta `Proyecto/`.

## Desarrollo local

Requiere la API corriendo en `http://localhost:8080`.

```bash
npm install
npm run dev
```

Vite sirve en `http://localhost:5173` y hace proxy de `/api` hacia `http://localhost:8080` (ver `vite.config.js`).

Variables de entorno (copiar `.env.example` a `.env` si quieres cambiarlas):

| Variable | Por defecto | Uso |
|---|---|---|
| `VITE_API_URL` | `/api` | Base de las peticiones a la API |
| `VITE_WHATSAPP_NUMERO` | `50370000000` | Número del enlace `wa.me` (solo dígitos, con código de país) |

## Scripts

```bash
npm run dev       # servidor de desarrollo con HMR
npm run lint      # ESLint (sin errores)
npm run build     # build de producción en dist/
npm run preview   # sirve el build
```

## Producción con Docker

El `Dockerfile` compila con Node 22 y sirve `dist/` con nginx. `nginx.conf` hace de proxy de `/api` hacia el contenedor `backend` y aplica el fallback de SPA para React Router. Se levanta desde la carpeta `Proyecto/` con `docker compose up --build`.

## Estructura

- `src/api/`: instancia axios e interceptores (Bearer solo con token vigente; 401 en `/panel` → `/login?session=expired`).
- `src/app/`: router y guardas por rol (`RutaPrivada`, `RutaAdmin`).
- `src/auth/`: login, contexto y almacén de sesión en `localStorage` (`lpp_token`, `lpp_usuario`).
- `src/components/`: UI propia (Modal con `<dialog>`, toasts) y diálogos de catálogo, pedidos, insumos y productos.
- `src/hooks/`: `useCarrito` (carrito persistido en `localStorage`).
- `src/layout/`: panel interno y navegación por rol.
- `src/pages/`: catálogo público, pedidos, dashboard, productos, insumos, sin permiso y 404.
- `src/services/`: llamadas a la API.
- `src/utils/`: formato, fechas El Salvador, estados de pedido, mapeo de errores por campo, WhatsApp y listados paginados.
