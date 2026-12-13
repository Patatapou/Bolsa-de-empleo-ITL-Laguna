# Frontend — Bolsa de empleo ITL / Laguna

SPA en **React + Vite + React Router** que consume la API del backend (`docs/API.md`).

## Requisitos

- Node.js 26 LTS (ver `.nvmrc` en la raíz).
- API local en `http://localhost:3000/api` (ver `backend/README.md`).

## Configuración local

1. Copia `.env.example` como `.env` en `frontend/`.
2. Ajusta `VITE_API_URL` si tu API no corre en `http://localhost:3000/api`.
3. No subas `.env` al repositorio.

| Variable | Ejemplo | Uso |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000/api` | URL base del API, con prefijo `/api` |

En producción tras Nginx (mismo origen) el valor es `/api`.

## Comandos

```bash
npm ci
npm run lint
npm test
npm run build
npm run dev     # http://localhost:5173
```

## Estructura

```text
src/
├── components/     Layout, botones, campos, alertas, estados y carga
├── context/        AuthProvider (sesión), AuthContext y useAuth
├── hooks/          useCatalogos con caché de catálogos
├── pages/          Inicio, Login, Registro, Vacantes, Detalle, Alta y 404
├── services/       api.js: cliente Axios centralizado
├── styles/         index.css: tokens de diseño y estilos base
├── test/           Configuración de Vitest + Testing Library
└── utils/          Validación y formato de fechas/salario
```

## Decisiones del frontend (Fases 5–6)

- **Una sola puerta al API:** todas las llamadas pasan por `services/api.js`, que añade
  `Authorization: Bearer <token>` y normaliza los errores a `{ message }`.
- **Sesión persistente:** el token y el usuario se guardan en `localStorage`; al recargar se
  valida contra `GET /auth/me` y, ante `401`, se cierra la sesión y se redirige a `/login`.
- **Formularios controlados con `useState`**, validación en el cliente con los mismos criterios
  que el backend y errores visibles por campo.
- **Ruta protegida `RutaProtegida`:** recuerda el destino en `location.state.desde` y vuelve a él
  tras iniciar sesión.
- **URL como fuente de verdad:** filtros, búsqueda y página del listado viven en la URL, de modo
  que se pueden compartir o recargar sin perder el estado.
- **Listado en filas y detalle:** el detalle conserva los filtros al volver; un id inexistente
  muestra una 404 amigable. El alta redirige al detalle creado y el borrado sólo aparece para un
  admin, con confirmación en línea.
- **Identidad visual:** azul institucional (`#0a2342`), ladrillo lagunero (`#a83e1c`) y papel de
  cal (`#f2f1ea`); una sola familia tipográfica, **Archivo Variable** (ejes de peso y ancho),
  servida desde el propio paquete `@fontsource-variable/archivo` (OFL-1.1), sin peticiones a
  servidores externos. La franja de municipios bajo la portada es la pieza de énfasis; el resto
  se mantiene sobrio, sin rejillas de tarjetas idénticas.
- **Pruebas:** Vitest + Testing Library cubren listado, detalle y alta (`npm test`); CI ejecuta
  lint, pruebas y build.

## Rutas

| Ruta | Página | Acceso |
|---|---|---|
| `/` | Inicio | Pública |
| `/login` | Iniciar sesión | Pública |
| `/registro` | Crear cuenta | Pública |
| `/vacantes` | Listado con filtros y paginación | Pública |
| `/vacantes/:id` | Detalle de la vacante | Pública |
| `/vacantes/nueva` | Publicar vacante | Protegida |
| `*` | 404 | Pública |
