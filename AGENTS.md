# AGENTS.md — Bolsa de empleo ITL / Laguna

Proyecto académico **Bolsa de empleo ITL / Laguna**: app MERN con API CRUD de Vacante, JWT con roles `usuario`/`admin`, MongoDB local y despliegue en OCI. Lo lee el modelo ejecutor de OpenCode al iniciar cada fase.

## Fuente de verdad

- `Plan_Implementacion_Proyecto.md` es el plan maestro en la raíz: contexto, fases, tareas y criterios de aceptación. Léelo completo antes de trabajar.
- Sólo se edita su **sección 6 (6.1–6.6)**; el resto cambia únicamente con autorización de Maik (dueño del repo).
- Si el plan y la rúbrica de la materia difieren, gana la rúbrica.
- El `README.md` raíz contiene la documentación inicial; las instrucciones completas de instalación se agregarán en las fases correspondientes.

## Estado actual (Fase 0)

- Ya existen los directorios de andamiaje `backend/`, `frontend/`, `.github/` y `deploy/`, pero todavía no hay `package.json` ni aplicación ejecutable. No inventes scripts ni comandos: cuando aparezcan, verifica los scripts reales en cada `package.json`.
- Comandos objetivo (plan §5): backend `npm ci && npm run lint && npm test`; frontend `npm ci && npm run lint && npm run build`; datos de ejemplo `npm run seed`.
- Ramas de trabajo: `features/<usuario>` (hoy `features/maik`).
- Trabajo **lineal, una fase por sesión**. Responsables: Jose Miguel (0, 1, 2, 7), Juan Hugo (3, 4), Bryan (5, 6).

## Reglas inviolables

- **Nunca** ejecutes `git add/commit/push/merge/rebase/reset/stash/tag/cherry-pick`, no crees ni borres ramas y no abras PRs (`gh pr`, `gh repo`, API de GitHub). El humano los corre: entrégale los comandos exactos ya sustituidos.
- Git permitido (sólo lectura): `status`, `diff`, `log`, `show`, `branch --show-current`, `ls-files`. Úsalo para comprobar que no aparecen `.env`, `node_modules/` ni `dist/`.
- Antes de tocar archivos, `git branch --show-current` debe devolver `features/<usuario>`. Si devuelve `main`, `develop` u otra, detente y explica cómo cambiar (plan §4.3-A).
- Nunca leas ni imprimas `.env`; sólo se versiona `.env.example` con marcadores. Nada de secretos reales en código, docs, tests, logs ni mensajes.
- Una fase por sesión: al terminar todas sus tareas, actualiza el tablero (sección 6) y emite el **mensaje de PARADA** del plan §4.4 con usuario y fase reales. No empieces la siguiente.
- Implementa **sólo** lo que está en el plan; lo extra va a Fase 8 y requiere autorización. Dependencias nuevas: justifícalas y comprueba que existen con `npm view <paquete>`.
- Comandos destructivos (borrar carpetas, vaciar la base, reinstalar masivo) sólo con confirmación explícita del desarrollador.
- Marca `[x]` sólo si corriste la verificación y revisaste su salida; si no pudiste, usa `[~]` con la razón. Nunca afirmes "funciona" sin evidencia.
- GitHub web, consola de OCI, SSH e instalaciones locales son **acciones manuales**: emite un bloque 🔧 (qué, por qué, dónde, pasos, qué debe devolver el usuario, cómo comprobar), regístralo en 6.4 y continúa con lo independiente.

## Skills

- `grill-me`: al inicio de cada fase, ante cualquier ambigüedad y antes de la PARADA (plan §2).
- `frontend-design` y `browser` (equivalente al `agent-browser` del plan): diseño y verificación de la app en `localhost` durante las Fases 5–7.
- No uses skills para preguntas ya resueltas en el Registro de decisiones (6.3). Si falta la skill que pide el plan, dilo en vez de improvisar.

## Arquitectura objetivo (verificar contra el código cuando exista)

- Monorepo: `backend/` (Express ESM con `src/{app,server,config,routes,controllers,models,middleware,utils}`), `frontend/` (React + Vite + React Router, llamadas centralizadas en `src/services/api.js`), `docs/` y `deploy/` (plantillas PM2/Nginx sin secretos).
- MongoDB local `mongodb://127.0.0.1:27017/<bd>` + Mongoose; `GET /api/health` informa también el estado de Mongo.
- Errores del API siempre JSON `{ message }` con el código HTTP correcto.
- Permisos: POST autenticado, PUT autor o admin, **DELETE sólo admin**; el autor sale del token, nunca del body; el registro siempre crea rol `usuario`.
- Frontend: formularios **controlados con `useState`** (la rúbrica excluye `react-hook-form`), sin React Query, con estados loading/error/vacío.
- Producción: Nginx sirve `dist` con *fallback* a `index.html` y hace proxy de `/api`; `trust proxy` configurable. Sólo Maik despliega, desde `main`.
- Dominio y textos en español; datos de ejemplo ficticios con sabor local.
