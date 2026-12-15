# Plan de Implementación — Bolsa de empleo ITL / Laguna

> **Documento maestro del proyecto.** Lo lee el modelo ejecutor (OpenCode Go) al inicio de cada fase y lo consulta todo el equipo (Jose Miguel, Juan Hugo y Bryan).
> Este plan **no contiene código a propósito**: define el *qué*, el *orden* y las *reglas*. El *cómo* lo resuelve el ejecutor, validando con el desarrollador mediante `grill-me`.
> **Versión 2:** ajustada a la rúbrica de la materia (MongoDB local, OCI con PM2 + Nginx, CRUD completo, solo admin elimina, demo de 5 min) y al reparto de roles del equipo. Si el plan y la rúbrica difieren, gana la rúbrica.
> Solo se editan las secciones marcadas **(actualizable)**: sección 6 completa. Todo lo demás cambia únicamente si el dueño del repositorio (Maik) lo autoriza.

---

## 0. Cómo usar este documento

1. Quien vaya a trabajar una fase abre OpenCode en la raíz del repositorio, **sobre su propia rama** `features/<usuario>`.
2. Pega este **prompt de arranque** (sustituyendo `<usuario>` y `<N>`):

```
Lee por completo Plan_Implementacion_Proyecto.md y AGENTS.md. Soy <usuario>, estoy en la rama features/<usuario>.
Vamos a ejecutar la Fase <N>. Empieza con grill-me para alinear decisiones, respeta las reglas inviolables
(sin git add/commit/push ni PRs) y detente con el mensaje de PARADA al terminar la fase.
```

3. El ejecutor trabaja **una sola fase por sesión**, marca las tareas en la sección 6 y se detiene.
4. El desarrollador ejecuta manualmente el protocolo de la sección 4 (add → commit → push → PR a `develop` → CI → aprobación → PR a `main`).
5. Solo cuando la fase anterior esté en `develop` (y de preferencia en `main`) empieza la siguiente. **Nunca se trabajan dos fases a la vez.**

---

## 1. Reglas inviolables (para el modelo ejecutor)

### 1.1 Git y GitHub: control 100% manual

**Está estrictamente prohibido** que el ejecutor ejecute, solicite ejecutar por su cuenta o automatice:

- `git add`, `git commit`, `git push`
- `git merge`, `git rebase`, `git reset`, `git cherry-pick`, `git stash`, `git tag`
- crear o borrar ramas (`git checkout -b`, `git switch -c`, `git branch -d/-D`)
- cualquier variante con `--force`
- **Pull Requests** en cualquier forma: `gh pr ...`, `gh repo ...`, llamadas a la API de GitHub o integraciones/MCP que creen commits, ramas o PRs

**Permitido (solo lectura):** `git status`, `git diff`, `git log`, `git show`, `git branch --show-current`, `git ls-files`.

Si el usuario pide a mitad de fase que lo haga el modelo, el ejecutor **rehúsa citando esta regla** y le entrega los comandos exactos para que los corra él mismo.

### 1.2 Parada obligatoria al terminar cada fase

Al completar todas las tareas de una fase, el ejecutor **se detiene**, no avanza a la siguiente y emite el *mensaje de PARADA* (sección 4.4) con los comandos exactos, ya sustituidos con el usuario y la fase reales (nunca "ver sección 4").

### 1.3 Verificación de rama al iniciar

Antes de tocar archivos: `git branch --show-current` debe devolver `features/<usuario>`. Si devuelve `main` o `develop` (o cualquier otra), **detenerse** y explicar cómo cambiar de rama (sección 4.3, paso A).

### 1.4 Secretos y datos sensibles

- Nunca crear, leer en voz alta ni imprimir el contenido de `.env`. Solo se versiona `.env.example` con marcadores.
- Nunca poner secretos, cadenas de conexión ni contraseñas reales en código, README, tests, logs o mensajes.
- Verificar con `git status` que `.env`, `node_modules/` y artefactos de build no aparezcan como archivos a versionar.

### 1.5 Acciones manuales en servicios externos

Cuando una tarea requiera algo que el ejecutor **no puede hacer** (GitHub web, consola de Oracle Cloud, el servidor por SSH, instalar algo en la máquina, crear cuentas), debe:

1. Detener las tareas que dependen de eso (puede continuar con las independientes).
2. Emitir un bloque **🔧 ACCIÓN MANUAL REQUERIDA** con: **qué** se necesita y **por qué**, **dónde** (URL o ruta de menús), **pasos numerados**, **qué dato debe devolverle el usuario** (sin pegar secretos en el chat; basta "listo") y **cómo comprobar** que quedó bien.
3. Registrarla en 6.4 *Acciones manuales pendientes*.

### 1.6 Alcance y disciplina

- Implementar **solo** lo que está en el plan. Todo lo extra vive en la Fase 8 y requiere autorización.
- Ante cualquier ambigüedad o decisión que cambie la visión del producto: `grill-me`, no suposiciones.
- **Dependencias:** justificar cada paquete nuevo (para qué, alternativa en el material del curso). Antes de instalar, comprobar que existe y es mantenido (`npm view <paquete>`). Preferir lo visto en el curso. Versiones fijadas por el `package-lock.json` (que **sí** se versiona).
- **Comandos destructivos** (borrar carpetas, vaciar la base de datos, `rm -rf`, reinstalaciones masivas) solo con confirmación explícita del desarrollador.

### 1.7 Honestidad de verificación

Una tarea se marca `[x]` **solo si el ejecutor corrió la verificación correspondiente y revisó su salida** (lint, tests, build, arranque, prueba manual). Si algo no se pudo ejecutar (por ejemplo, no hay base de datos disponible), se declara explícitamente y la tarea queda `[~]` (parcial) con la razón. Nunca afirmar "funciona" sin haberlo corrido.

### 1.8 Mantener el tablero

Al avanzar, actualizar la sección 6 (estado de tareas, decisiones, acciones manuales, bitácora). Ese es el **único** cambio permitido a este archivo y viaja en el commit de la fase.

### 1.9 Prohibido en la entrega (rúbrica de la materia)

Nunca versionar `.env` con secretos ni `node_modules`; nunca dejar el proyecto solo con frontend o solo con backend; el tema es el **#2 del catálogo** (Bolsa de empleo ITL / Laguna). Las contraseñas de los usuarios de prueba **no** se escriben en el repo (README incluido): se entregan por canal privado o Moodle.

### 1.10 Comprensión del equipo

La rúbrica exige que **los tres integrantes expliquen el flujo completo** en la demo. Por eso el ejecutor debe, en cada PARADA, dejar por escrito 3 a 5 puntos de "lo que debes poder explicar" de lo construido, en lenguaje claro y sin asumir que quien lee escribió el código. Si el desarrollador no entiende algo, el ejecutor lo explica antes de cerrar la fase.

---

## 2. Uso de skills

| Skill                     | Úsala cuando                                                                                                                                                                                                                                                                  | NO la uses                                                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| **grill-me**        | **Siempre.** (a) Al iniciar cada fase, sobre las decisiones pendientes de esa fase. (b) Cuando surja ambigüedad o una decisión que afecte la visión. (c) Antes de la PARADA, para confirmar con el desarrollador que lo construido coincide con lo que él imaginaba. | Para preguntas triviales ya resueltas en el Registro de decisiones (6.3).                                                               |
| **frontend-design** | Fases 5 y 6 (y ajustes de 7/8): identidad visual, layout, componentes, estados vacíos/carga/error, responsive.                                                                                                                                                                | Backend, CI, configuración, documentación, pruebas de API.                                                                            |
| **agent-browser**   | Verificar la app corriendo en `localhost` (flujos, formularios, responsive, capturas) en Fases 5–7.                                                                                                                                                                         | Para iniciar sesión en GitHub, Atlas u otros servicios del usuario; nunca introducir credenciales reales en un navegador automatizado. |
| **find-skills**     | **Solo** si una tarea no está cubierta por las skills disponibles (por ejemplo pruebas, CI, despliegue). Buscar, evaluar la skill y **proponerla al desarrollador** antes de instalarla.                                                                          | De forma rutinaria o "por si acaso"; si ya hay una skill adecuada, usar esa.                                                            |

Regla práctica: en una fase solo-backend se usa `grill-me` (+ `find-skills` si falta algo); en fases con interfaz se suma `frontend-design` y `agent-browser`.

---

## 3. Contexto del proyecto

### 3.1 Objetivo

Este proyecto es **Bolsa de empleo ITL / Laguna** para la materia *Desarrollo Web FullStack I* (entidad **Vacante**; módulos clave: listado, filtro por modalidad/municipio, detalle y publicar vacante). Se entrega como una app **MERN** con API CRUD sobre **MongoDB local**, SPA en React, autenticación JWT con rol admin, **publicada en la instancia OCI** y lista para una **demo de máximo 5 minutos**.

> **La rúbrica de la materia manda.** Lo obligatorio está en 3.10. Si este plan y la rúbrica difieren, gana la rúbrica y se corrige el plan.

### 3.2 Alcance

**Obligatorio (rúbrica):**

1. **API CRUD completa** de Vacante: lista, detalle, crear, editar (PUT) y eliminar (**solo admin**).
2. **Listado** con **al menos 2 filtros** por query string: modalidad y municipio (más búsqueda de texto opcional).
3. **Detalle** y **alta** de vacante (formulario **controlado** con validación en cliente).
4. **Registro e inicio de sesión** (bcrypt + JWT) con roles `usuario` y `admin`.
5. Páginas **Inicio, Listado, Detalle, Alta y 404**, más Login y Registro.
6. **"Eliminar" oculto o deshabilitado** en la UI para quien no es admin, y rechazado por el API.
7. **Despliegue en OCI**: MongoDB local en la instancia, API con PM2, Nginx sirviendo el frontend y haciendo proxy de `/api`, flujo completo probado desde la IP pública.
8. README, datos de ejemplo con sabor local y demo.

**Plus (hasta +5 puntos; no compensa que falte algo obligatorio):** edición desde la UI (PUT), colección Postman/Thunder, script seed (el seed ya forma parte de la Fase 4).
**Extras propios (prioridad más baja, Fase 8):** HTTPS con subdominio, "mis vacantes", refresh token.

### 3.3 Equipo y roles

Tres personas, **trabajo lineal** (una a la vez) para evitar conflictos de merge. Cada quien usa su rama `features/<usuario>` (reutilizada entre fases). Dueño del repositorio y único que aprueba hacia `main`: **Maik**.

| Persona                            | Rol (según la rúbrica)                   | Fases      |
| ---------------------------------- | ------------------------------------------ | ---------- |
| **Jose Miguel Esparza Mota** | Gobierno + Integración/OCI + backend base | 0, 1, 2, 7 |
| **Juan Hugo Ponce Gonzalez** | Backend                                    | 3, 4       |
| **Bryan Hernandez Saldivar** | Frontend                                   | 5, 6       |

**Servidor:** la app vive en la instancia **Rocky Linux de Oracle Cloud de Jose Miguel** (acceso por SSH). El profesor asigna un subdominio por equipo apuntando a la IP pública. **Bryan y Juan Hugo no tienen acceso a la instancia**: solo Jose Miguel despliega, desde `main`.

**Regla de la rúbrica:** *en la demo los tres deben poder explicar el flujo completo; no vale que solo uno "sepa" el proyecto.* Por eso cada PARADA incluye "lo que debes poder explicar" (4.4) y la Fase 7 incluye un ensayo con los tres.

### 3.4 Stack (obligatorio por rúbrica salvo donde se indica)

| Tema                | Decisión                                                                                                                                             | Origen                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Estructura          | Monorepo: `backend/` + `frontend/` (+ `docs/`, `deploy/`)                                                                                     | Rúbrica                        |
| Base de datos       | **MongoDB local** (Community o Docker) + Mongoose; URI `mongodb://127.0.0.1:27017/<nombre_bd>`; en OCI, Mongo **en la misma instancia** | Rúbrica                        |
| API                 | Node.js LTS + Express, **ESM**, carpetas `routes/controllers/models/middleware`                                                               | Rúbrica                        |
| Lenguaje            | JavaScript (ESM)                                                                                                                                      | Rúbrica                        |
| Frontend            | React + Vite + React Router; llamadas centralizadas en `src/services/api.js`                                                                        | Rúbrica                        |
| Autenticación      | Registro/login, bcrypt (costo 12), JWT, roles `usuario` / `admin`                                                                                 | Rúbrica                        |
| Producción         | Instancia OCI (Rocky Linux) + Mongo en el servidor + **PM2** + **Nginx**; puertos **22 y 80**                                       | Rúbrica                        |
| Validación         | Zod en backend (campos obligatorios + enums del dominio); en el cliente, validación propia o Zod                                                     | Plan (confirmar D7)             |
| HTTP del cliente    | Axios con interceptores (token en cada petición, errores normalizados)                                                                               | Plan                            |
| Formularios         | **Controlados con `useState`** (la rúbrica pide formulario controlado; no usar `register` de react-hook-form)                              | Rúbrica                        |
| Estado del servidor | `useEffect` + `useState` con estados loading/error/vacío; **sin React Query** por defecto                                                  | Plan (menos riesgo en 1 semana) |
| Seguridad           | helmet, CORS para el origen del frontend, rate limit en auth, `trust proxy` configurable tras Nginx                                                 | Plan                            |
| Pruebas             | Vitest o Jest + Supertest + mongodb-memory-server (backend, solo en CI/tests); frontend opcional                                                      | Plan                            |
| CI                  | GitHub Actions en PRs a `develop` y `main`                                                                                                        | Flujo del equipo                |
| Idioma              | Dominio y textos en español; errores del API con la clave `message`                                                                                | Plan                            |

### 3.5 Modelo de datos conceptual

**Usuario:** nombre, correo (único, minúsculas), contraseña (solo hash, nunca expuesta), rol (`usuario` por defecto, `admin`), fechas.

**Vacante (campos propuestos a confirmar):** título, empresa, descripción, modalidad (`presencial` / `remoto` / `híbrido`), municipio (catálogo cerrado), salario (opcional), requisitos (opcional), contacto o forma de postular, activa (sí/no), autor (referencia a Usuario, **tomado del token, nunca del cuerpo de la petición**), fechas.

**Catálogo de municipios propuesto (a confirmar):** Torreón, Gómez Palacio, Lerdo, Matamoros, Francisco I. Madero, San Pedro.

### 3.6 API conceptual (todas bajo `/api`)

| Método y ruta           | Acceso               | Propósito                                                                 |
| ------------------------ | -------------------- | -------------------------------------------------------------------------- |
| `GET /health`          | Público             | Salud del servicio (incluye estado de Mongo)                               |
| `POST /auth/register`  | Público             | Crear cuenta (rol siempre `usuario`)                                     |
| `POST /auth/login`     | Público             | Iniciar sesión, devuelve token                                            |
| `GET /auth/me`         | Autenticado          | Usuario actual                                                             |
| `GET /catalogos`       | Público             | Modalidades y municipios válidos                                          |
| `GET /vacantes`        | Público             | Lista con filtros `modalidad`, `municipio`, `q`, `page`, `limit` |
| `GET /vacantes/:id`    | Público             | Detalle                                                                    |
| `POST /vacantes`       | Autenticado          | Publicar vacante                                                           |
| `PUT /vacantes/:id`    | Autor o admin        | Editar vacante                                                             |
| `DELETE /vacantes/:id` | **Solo admin** | Eliminar vacante                                                           |

### 3.7 Páginas y rutas del frontend

`/` **Inicio** (qué problema resuelve, accesos) · `/vacantes` **Listado** con filtros · `/vacantes/:id` **Detalle** · `/vacantes/nueva` **Alta** (protegida) · `/login` · `/registro` · cualquier otra → **404**. *(Plus: `/vacantes/:id/editar`.)*

### 3.8 Estructura de carpetas objetivo

```
Bolsa-de-empleo-ITL-Laguna/
├── backend/
│   ├── src/        (app, server, config, routes, controllers, models, middleware, utils)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/        (components, pages, services/api.js, context)
│   ├── .env.example
│   └── package.json
├── docs/           (API.md, DESPLIEGUE.md, DEMO.md)
├── deploy/         (plantillas de PM2 y Nginx, sin secretos)
├── .github/        (workflows/ci.yml, CODEOWNERS, pull_request_template.md)
├── AGENTS.md
├── Plan_Implementacion_Proyecto.md
├── README.md
└── .gitignore / .gitattributes / .editorconfig / .nvmrc
```

La estructura `backend/` + `frontend/` + `README.md` es la que exige la rúbrica; lo demás es adicional.

### 3.9 Convenciones

- **Commits** (los hace el humano): `tipo(fase-N): descripción corta` con tipos `feat`, `fix`, `docs`, `chore`, `test`, `ci`.
- **Errores del API:** siempre `{ message }` con el código HTTP correcto; mensajes de credenciales genéricos (no revelar si falló el correo o la contraseña); errores claros para 400/401/403/404.
- **Seguridad por defecto:** validar en el borde, nunca confiar en el cuerpo para rol/autor, no devolver contraseñas, no mostrar stack en producción.
- **Datos de ejemplo:** empresas y vacantes **ficticias** con sabor local (Laguna / México).

### 3.10 La rúbrica de la materia y su trazabilidad

| Bloque            | Qué se evalúa                                                  | Pts | Fases que lo cubren         |
| ----------------- | ---------------------------------------------------------------- | --- | --------------------------- |
| A. Backend        | Estructura, CRUD, MongoDB local, validación, filtros            | 20  | 1, 3, 4                     |
| B. Frontend       | Router, consumo del API, formulario, UX básica                  | 20  | 5, 6                        |
| C. Integración   | CORS, env, JWT, roles, errores claros                            | 15  | 3, 5, 6, 7                  |
| D. Despliegue OCI | SSH, Mongo en servidor, PM2, Nginx, acceso por IP/URL            | 20  | 2, 7                        |
| E. Calidad        | Repo, README (local + OCI), código legible                      | 10  | 0, 7                        |
| F. Demo / equipo  | Demo de 5 min en OCI, participación de los 3, dominio coherente | 15  | 7 (y comprensión en todas) |

**Para acreditar:** mínimo **70 puntos**, flujo feliz (**listar + crear + login**) y **app accesible en la instancia OCI**. Escala: 90–100 Excelente · 80–89 Notable · 70–79 Suficiente · 60–69 Deficiente · <60 No acreditado. El plus (hasta +5) **no** compensa la falta de API, SPA o despliegue.

Dato clave: **35 de 100 puntos dependen de OCI** (bloque D + demo en la instancia). El despliegue **no se deja para el final**.

**Prohibido en la entrega:** subir `.env` con secretos, subir `node_modules`, entregar solo frontend o solo backend, o un tema distinto al asignado sin avisar al profesor.

**Qué se entrega:** (1) enlace al repo sin `node_modules` ni `.env`; (2) README completo (local + OCI); (3) **IP pública** (o URL) de la instancia; (4) usuarios de prueba, al menos un usuario y un admin, con contraseñas **por canal privado o Moodle, nunca en el repo**; (5) nombre del proyecto (**Bolsa de empleo ITL / Laguna**) y nombres de los 3 integrantes; (6) presentación/demo el día indicado.

**Guion de demo (máx. 5 min):** 1) abrir la app por la IP/URL de OCI → Inicio; 2) listar y mostrar un filtro; 3) registrarse o entrar como usuario; 4) crear una vacante desde el formulario; 5) intentar eliminar sin ser admin → falla o no se muestra; 6) entrar como admin → eliminar → listado actualizado; 7) evidencia de infraestructura (`pm2 status`, Nginx/Mongo en el servidor).

### 3.11 Calendario sugerido (1 semana)

La rúbrica propone: días 1–2 Mongo local + CRUD + listado/alta; día 3 auth/JWT; días 4–5 subir a OCI y ensayar. Adaptado al flujo lineal del equipo:

| Día | Qué                                                                     | Quién          |
| ---- | ------------------------------------------------------------------------ | --------------- |
| 1    | Fases 0 y 1 (+ adelantar infraestructura OCI en paralelo, sin tocar Git) | Maik            |
| 2    | Fase 2 (despliegue base) y arranque de Fase 3                            | Maik → Hugo    |
| 2–3 | Fases 3 y 4 (auth y CRUD)                                                | Hugo            |
| 3–4 | Fases 5 y 6 (frontend)                                                   | Bryan           |
| 4–5 | Fase 7: integración, redeploy final, README, ensayo de demo             | Maik + los tres |

Ajustar con la **fecha real de entrega y de demo** (decisión D12). Con trabajo lineal cada relevo consume tiempo: acordar de antemano el horario en que cada persona recibe la rama.

---

## 4. Flujo de Git y protocolo de entrega

### 4.1 Flujo

```
 features/<usuario>  ──PR (CI verde)──▶  develop  ──pruebas + aprobación de Maik──PR──▶  main
        ▲                                   │
        └──── `git merge develop` al iniciar cada fase (trae lo último) ────┘
```

### 4.2 Reglas de merge (críticas con ramas reutilizables)

- Los PR se fusionan con **"Create a merge commit"**. **No** usar *Squash* ni *Rebase and merge*: como cada persona reutiliza su rama, el squash/rebase reescribe la historia y provoca conflictos en la siguiente fase.
- En GitHub **desactivar** "Automatically delete head branches" (las ramas `features/<usuario>` deben sobrevivir al merge).
- **Nadie** hace push directo a `develop` ni a `main`; solo por PR.
- Que `develop` aparezca "1 commit por detrás de `main`" tras un PR a `main` es normal e inofensivo.

### 4.3 Protocolo paso a paso (lo ejecuta el humano)

Sustituir `<usuario>` (maik, bryan o hugo), `<N>` (número de fase) y `<descripción>`.

**A. Antes de empezar una fase (sincronizar rama)**

```
git fetch origin
git checkout develop
git pull origin develop
git checkout features/<usuario>
git merge develop
git branch --show-current
git status
```

- Si tu rama **no existe todavía**: `git checkout -b features/<usuario> develop`.
- Si existe en GitHub pero no en tu máquina: `git checkout -b features/<usuario> origin/features/<usuario>`.
- `git branch --show-current` debe mostrar `features/<usuario>` y `git status` debe estar limpio.

**B. Al recibir la PARADA (revisar antes de guardar)**

```
git status
git diff --stat
git diff
```

Revisa que entiendes lo que cambió y que **no** aparezcan `.env`, `node_modules/` ni archivos de build. Si algo sobra, avisa al ejecutor antes de continuar.

**C. Guardar y subir a tu rama**

```
git add .
git commit -m "feat(fase-<N>): <descripción>"
git push origin features/<usuario>
```

Primera vez que subes tu rama: `git push -u origin features/<usuario>`.

**D. Pull Request a `develop`** (GitHub web)

1. Repositorio → pestaña **Pull requests** → **New pull request**.
2. **base:** `develop` · **compare:** `features/<usuario>`.
3. Título: `Fase <N>: <descripción>`; completa la plantilla (checklist).
4. **Create pull request** y espera a que **CI quede en verde**. Si falla, copia el error al ejecutor, corrígelo y repite C (el PR se actualiza solo con el nuevo push).
5. Con CI verde: **Merge pull request → Create a merge commit → Confirm merge**.

*(Opcional con GitHub CLI, solo lo ejecuta el humano:* `gh pr create --base develop --head features/<usuario> --title "Fase <N>: <descripción>" --body "Ver checklist de la fase"` *)*

**E. Probar en `develop`**

```
git checkout develop
git pull origin develop
```

Luego correr la **verificación de la fase** (la lista el mensaje de PARADA; ver sección 5).

**F. Aprobación y PR a `main`** (Maik; luego, el despliegue es el paso G)

1. Si todo funciona en `develop`, Maik aprueba.
2. **Pull requests → New pull request** → **base:** `main` · **compare:** `develop` → título `Release Fase <N>` → crear.
3. CI en verde → **Merge pull request → Create a merge commit**.
4. Mantener tu máquina al día:

```
git checkout main
git pull origin main
git checkout develop
git pull origin develop
```

**G. Despliegue en OCI (solo Maik, después de cada PR a `main`)**
Plantilla general; los comandos exactos, rutas y nombres reales quedan en `docs/DESPLIEGUE.md` (Fase 2).

```
ssh -i <ruta-de-tu-llave> <usuario>@<ip-publica>
cd <ruta-del-proyecto>
git pull origin main
cd backend
npm ci --omit=dev
cd ../frontend
npm ci
npm run build
pm2 restart <nombre-de-la-app>
pm2 status
```

Después, probar la app por la IP pública (`http://<ip-publica>/api/health` y el flujo de la fase). Si algo falla, volver a la versión anterior según el procedimiento de reversa de `docs/DESPLIEGUE.md`.

### 4.4 Plantilla del mensaje de PARADA (obligatoria)

```
## ⏸️ PARADA — Fase <N> completada
Resumen (3-5 líneas): qué se construyó.
Tareas completadas: IDs (ej. F2-01 … F2-10) y las que quedaron parciales/pendientes con su razón.
Archivos creados/modificados: lista.
Verificación realizada: comandos corridos y resultado real.
Decisiones tomadas: (también registradas en 6.3).
Lo que debes poder explicar en la demo: 3 a 5 puntos de lo construido en esta fase.
Acciones manuales pendientes: bloques 🔧 si aplica.
Validación grill-me: confirmación de que coincide con tu visión.
Tu siguiente paso (<usuario>): protocolo B → C → D con los comandos ya sustituidos.
Cómo probar en develop (paso E): comandos concretos de esta fase.
```

---

## 5. Fases del proyecto

> Las **tareas** de cada fase viven en la sección 6.2 (única fuente de verdad). Aquí se define el responsable, el objetivo, las skills, las acciones manuales, los criterios de aceptación y cómo verificar.
> Cada fase empieza cuando la anterior ya está en `develop` (y, para despliegues, en `main`).
> Comandos de verificación de referencia — backend: `cd backend` → `npm ci` → `npm run lint` → `npm test` → `npm run dev`. Frontend: `cd frontend` → `npm ci` → `npm run lint` → `npm run build` → `npm run dev`. Servidor: `pm2 status` y `curl http://<IP-pública>/api/health`.

### Fase 0 — Gobierno y andamiaje del repositorio · *Responsable: Maik*

- **Objetivo:** dejar el repo y el equipo listos: decisiones tomadas, estructura, reglas para el agente, configuración de GitHub y MongoDB local funcionando en las tres máquinas.
- **Skills:** `grill-me` (visión, campos, municipios, estilo visual, fecha de entrega).
- **Acciones manuales:**
  1. **Crear `develop`** a partir de `main` (antes de activar protecciones): `git checkout main`, `git pull origin main`, `git checkout -b develop`, `git push -u origin develop`.
  2. **Invitar colaboradores:** repo → **Settings → Collaborators → Add people** → Bryan y Hugo con permiso **Write**.
  3. **Ajustes de merge:** **Settings → General → Pull Requests** → activar *Allow merge commits*; desactivar *Allow squash merging* y *Allow rebase merging*; **desactivar** *Automatically delete head branches*.
  4. **MongoDB local en cada máquina** (Maik, Hugo y Bryan): instalar MongoDB Community (o usar Docker) y `mongosh`; comprobar con `mongosh --eval "db.runCommand({ ping: 1 })"` que devuelve `ok: 1`. El ejecutor da los pasos exactos según el sistema operativo de cada quien.
  5. **Confirmar con el profesor** que el tema **#2** quedó asignado al equipo y registrar los nombres de los tres integrantes.
  6. Cada compañero crea su rama `features/<usuario>` cuando le toque su turno (protocolo 4.3-A).
- **Criterios de aceptación:** `develop` existe; colaboradores invitados; merge commits como único método; `mongosh` responde `ok: 1` en las tres máquinas; decisiones registradas; estructura de carpetas, `AGENTS.md`, README base, `.gitignore`, `CODEOWNERS` y plantilla de PR presentes.
- **Nota:** esta fase no tiene CI, así que su PR a `develop` es el único que se fusiona sin check.
- **Commit sugerido:** `chore(fase-0): andamiaje del repositorio y reglas del equipo`.

### Fase 1 — Backend base y CI · *Responsable: Maik*

- **Objetivo:** servidor Express con la estructura que pide la rúbrica, conectado a MongoDB local, seguro por defecto, con pruebas y CI.
- **Skills:** `grill-me`; `find-skills` solo si falta apoyo para pruebas o CI.
- **Acciones manuales:** (1) Tras el **primer PR con CI**, configurar protecciones: **Settings → Branches → Add branch protection rule** (o *Rulesets*). Para `develop` y `main`: *Require a pull request before merging*, *Require status checks to pass* (check del backend, que solo aparece tras correr el workflow una vez), *Block force pushes*. Para `main`, además *Require approvals = 1* (Maik, como administrador, puede usar el bypass cuando sea el autor). (2) Verificar **Settings → Actions → General** con Actions habilitado.
- **Criterios de aceptación:** arranca con variables válidas y **falla rápido** si faltan; conecta a `127.0.0.1:27017`; `/api/health` responde; rutas inexistentes devuelven JSON 404; hay logger, JSON y manejador de errores; lint y tests pasan; el workflow corre en PRs a `develop`/`main`.
- **Commit sugerido:** `feat(fase-1): backend base, seguridad y CI`.

### Fase 2 — Despliegue base en OCI ("de humo") · *Responsable: Maik*

- **Objetivo:** tener **desde el principio** la instancia lista y corriendo el backend base detrás de Nginx, para no dejar el despliegue (35 pts de la rúbrica) a la última hora. Cada fase posterior solo se vuelve a desplegar.
- **Prerrequisito:** Fase 1 ya en `main`. Las acciones de infraestructura (1 a 5) no dependen del código y Maik puede **adelantarlas desde el día 1, en paralelo**, sin tocar Git.
- **Skills:** `grill-me` (decisiones D9–D11); `find-skills` solo si falta apoyo para Rocky Linux/Nginx/PM2. El ejecutor **verifica la documentación vigente** de cada herramienta antes de dar comandos.
- **Qué prepara el ejecutor (en el repo):** configuración de producción, plantillas en `deploy/` (PM2 y Nginx, sin secretos) y `docs/DESPLIEGUE.md` con **comandos exactos para Rocky Linux**. No puede acceder al servidor: todo lo de allá es acción manual guiada.
- **Acciones manuales (las hace Maik):**

  1. **Conocer la instancia:** `cat /etc/os-release`, `uname -m`, `free -h`, `nproc`, `df -h`. En x86, MongoDB 5.0+ exige CPU con **AVX** (`grep -c avx /proc/cpuinfo` debe ser mayor que 0). Si hay poca RAM, planear **swap**.
  2. **Red de Oracle:** en la security list o NSG de la VCN, permitir entrada TCP **22 y 80**. **No** abrir 27017 (Mongo) ni 10000 (Webmin).
  3. **Firewall del sistema:** abrir HTTP en `firewalld` (hay que abrir puertos en **ambos** lados, Oracle y `firewalld`).
  4. **Instalar el stack:** Git, Node.js LTS, Nginx, PM2 y MongoDB Community desde su repositorio oficial; `mongod` habilitado y enlazado solo a `127.0.0.1`; verificar con `mongosh --eval "db.runCommand({ ping: 1 })"` → `ok: 1`.
  5. **Permisos y SELinux:** usuario **no root** para la app; **ubicar el proyecto en una ruta que Nginx pueda leer** (no bajo `/home` sin ajustes) y con el contexto SELinux correcto; **dejar SELinux activo** y permitir solo que Nginx se conecte a Node.
   6. **Transferir el proyecto mediante SFTP con llave SSH** desde el equipo local hacia el servidor; crear el `.env` de producción **directamente en el servidor** (nunca en Git ni en la sincronización, permisos restringidos), instalar dependencias de producción **en el servidor**.
  7. **PM2:** arrancar la API, registrar el arranque automático (`pm2 startup` + `pm2 save`) y comprobar `pm2 status`.
  8. **Nginx:** servir `frontend/dist` (con *fallback* a `index.html` para que recargar en rutas de React Router no dé 404) y reenviar `/api` al puerto de Node.
  9. **Probar por IP pública:** `http://<IP>/api/health`. Si el puerto 80 falla en la demo, **documentar el túnel SSH** como alternativa (la rúbrica lo permite).
  10. **Comunicar al profesor** la IP (ya entregada) y, cuando exista, anotar el subdominio (D11).

  - *Webmin es opcional:* no hace falta para publicar. Si se usa, su puerto se restringe a la IP de Jose Miguel o se entra por túnel SSH.
- **Criterios de aceptación:** `pm2 status` muestra la API en línea; `mongod` y Nginx activos; `/api/health` responde **por IP pública**; tras reiniciar el servidor todo vuelve solo; sin secretos en el repo; solo 22 y 80 expuestos; `docs/DESPLIEGUE.md` permite repetir la instalación y el *redeploy*.
- **Commit sugerido:** `docs(fase-2): guía y plantillas de despliegue en OCI`.

### Fase 3 — Autenticación y roles (backend) · *Responsable: Hugo*

- **Objetivo:** registrar e identificar usuarios de forma segura, con roles `usuario` y `admin`.
- **Skills:** `grill-me`.
- **Acciones manuales:** ninguna (usa el Mongo local de su máquina). Tras el merge a `main`, Maik redespliega (4.3-G).
- **Criterios de aceptación:** contraseñas solo como hash; el registro siempre crea rol `usuario` (el cuerpo no puede elevar privilegios); login con mensaje genérico; `/auth/me` solo con token válido; ninguna respuesta incluye la contraseña; rate limit estricto en login/registro; el middleware de roles queda listo para el `DELETE`.
- **Verificación:** tests de auth en verde + flujo registro → login → `/auth/me` con cliente HTTP.
- **Commit sugerido:** `feat(fase-3): autenticación JWT y roles usuario/admin`.

### Fase 4 — CRUD de Vacantes (backend) · *Responsable: Hugo*

- **Objetivo:** API CRUD completa de Vacante con filtros, permisos y datos de ejemplo.
- **Skills:** `grill-me` (confirmar catálogo y campos).
- **Acciones manuales:** ninguna. Tras el merge a `main`, Maik redespliega y hace `npm run seed` en el servidor si corresponde.
- **Criterios de aceptación:** lista, detalle, crear, **editar (PUT)** y **eliminar** funcionan; **solo admin elimina** (usuario → 403, sin token → 401); al menos **2 filtros** (modalidad y municipio, combinables); validación de obligatorios y enums; paginación; autor tomado del token; los operadores de MongoDB inyectados en la query no tienen efecto; **al reiniciar Node con Mongo arriba, los datos siguen**; seed con datos locales ficticios y un usuario y un admin de prueba (bloqueado en producción salvo autorización explícita de Maik); `docs/API.md` completo para que Bryan consuma el API.
- **Verificación:** tests en verde + `npm run seed` + consultas manuales con distintos filtros + prueba de DELETE como usuario y como admin.
- **Commit sugerido:** `feat(fase-4): CRUD de vacantes con filtros y permisos`.

### Fase 5 — Frontend base y sesión · *Responsable: Bryan*

- **Objetivo:** esqueleto del cliente React con la estructura de la rúbrica, identidad visual, navegación, sesión y páginas Inicio, Login, Registro y 404.
- **Skills:** `grill-me`, `frontend-design`, `agent-browser`.
- **Acciones manuales:** tras el primer PR con el job de frontend, **agregar el check del frontend** a las protecciones de rama.
- **Criterios de aceptación:** compila y corre; `services/api.js` centraliza **todas** las llamadas y envía `Authorization: Bearer …`; URL del API por variable de entorno; Inicio explica qué problema resuelve; registro e inicio de sesión funcionan contra el backend (formularios controlados con validación); sesión persiste al recargar; ruta protegida redirige a login y regresa al destino; página 404 propia; layout responsivo.
- **Verificación:** frontend completo + recorrido con `agent-browser` (registro → login → logout → ruta protegida → URL inexistente).
- **Commit sugerido:** `feat(fase-5): base del frontend, sesión y páginas de acceso`.

### Fase 6 — Frontend de vacantes · *Responsable: Bryan*

- **Objetivo:** cumplir de punta a punta en la UI el listado, filtros, detalle, alta y eliminación por admin.
- **Skills:** `grill-me`, `frontend-design`, `agent-browser`.
- **Acciones manuales:** ninguna. Tras el merge a `main`, Maik redespliega (4.3-G).
- **Criterios de aceptación:** listado con estados **loading / error / vacío**; filtros por modalidad y municipio (reflejados en la URL); paginación; detalle con forma de postular y 404 amigable; **alta con formulario controlado**, validación en cliente y POST; **tras crear, redirige al detalle**; **"Eliminar" visible solo para admin** (oculto o deshabilitado para usuario) con confirmación, y el listado se actualiza; 401 lleva a login y 403 muestra un mensaje claro; usable en móvil y escritorio.
- **Verificación:** frontend completo + recorrido con `agent-browser` de los pasos 2 a 6 del guion de demo en local.
- **Commit sugerido:** `feat(fase-6): listado, filtros, detalle, alta y eliminación por admin`.

### Fase 7 — Integración, QA, README y demo · *Responsable: Maik, con los tres*

- **Objetivo:** dejar el producto estable en OCI, documentado, ensayado y listo para entregar.
- **Skills:** `grill-me` (preguntas de comprensión al equipo y validación final), `agent-browser`, `frontend-design` para retoques.
- **Acciones manuales:** (1) **Redeploy final** desde `main` siguiendo `docs/DESPLIEGUE.md`. (2) **Ensayo cronometrado de la demo con los tres** (≤5 min), probando antes: usuario y admin de prueba, `pm2 status`, `mongosh`, Nginx. (3) Entregar la IP pública, los usuarios de prueba **por canal privado** y los datos del equipo. (4) Si se desea, etiqueta `v1.0.0`: `git checkout main`, `git pull origin main`, `git tag v1.0.0`, `git push origin v1.0.0`.
- **Criterios de aceptación:** flujo completo (login, listar, filtrar, crear, eliminar como admin, intento de eliminar como usuario) probado **desde la IP pública**; CORS y variables de entorno correctos; checklist de seguridad de la Unidad 5 revisada; `npm audit` sin críticos pendientes; README con instalación local, despliegue y *redeploy*, endpoints, usuarios de prueba (sin contraseñas) y **quién hizo qué**; repo sin `.env` ni `node_modules`; **los tres explican el flujo completo**; autoevaluación con la rúbrica ≥ 70 puntos.
- **Commit sugerido:** `chore(fase-7): QA final, README y guion de demo`.

### Fase 8 — Extras y plus (OPCIONAL, solo con autorización de Maik)

- **Objetivo:** puntos extra y mejoras si **todo lo obligatorio está completo**. Orden: E1 edición desde la UI (plus) → E2 colección Postman/Thunder (plus) → E3 HTTPS con el subdominio (abrir 443) → E4 "mis vacantes" → E5 refresh token.
- **Skills:** `grill-me`; `frontend-design` en cambios de UI.
- **Criterios de aceptación:** cada extra con sus pruebas y sin romper lo obligatorio; verificación de propiedad **en el servidor**; se redespliega con el procedimiento de la Fase 2.

---

## 6. Avance del proyecto (actualizable)

**Leyenda:** `[ ]` pendiente · `[~]` parcial / con observaciones · `[x]` hecha y verificada

### 6.1 Tablero global

| Fase | Nombre                          | Peso aprox. | Responsable   | Estado       | PR a develop | En main |
| ---- | ------------------------------- | ----------- | ------------- | ------------ | ------------ | ------- |
| 0    | Gobierno y andamiaje            | 5 %         | Jose Miguel   | 🟩 En main | ✅           | ✅      |
| 1    | Backend base y CI               | 10 %        | Jose Miguel   | 🟩 En main | ✅           | ✅      |
| 2    | Despliegue base en OCI          | 10 %         | Jose Miguel   | 🟨 En curso | —           | ⬜      |
| 3    | Autenticación y roles          | 15 %        | Hugo          | 🟦 En develop (PR #6) | ✅           | ⬜      |
| 4    | CRUD de Vacantes                | 15 %        | Hugo          | 🟨 En curso (código verificado; pendiente commit/PR) | —           | ⬜      |
| 5    | Frontend base y sesión         | 10 %        | Bryan         | 🟨 En curso (Fase cerrada; commit `1d65aca` sin PR) | —           | ⬜      |
| 6    | Frontend de vacantes            | 15 %        | Bryan         | 🟨 En curso (Fase cerrada; pendiente commit/PR) | —           | ⬜      |
| 7    | Integración, QA, README y demo | 20 %        | Maik + equipo | ⬜ Pendiente | —           | ⬜      |
| 8    | Extras y plus (opcional)        | —          | ______        | ⬜ Opcional  | —           | ⬜      |

Estados: ⬜ Pendiente · 🟨 En curso · 🟦 En PR / en develop · 🟩 En main.

### 6.2 Tareas por fase

**Fase 0 — Gobierno y andamiaje (Maik)**

- [x] F0-01 Ejecutar `grill-me`: visión, campos de Vacante, municipios, estilo visual, estrategia de pruebas, fecha de entrega/demo; registrar en 6.3.
- [x] F0-02 Verificar rama actual y estado limpio (solo lectura).
- [x] F0-03 Crear `backend/`, `frontend/`, `docs/` y `deploy/` con README mínimo.
- [x] F0-04 `.gitignore` raíz (dependencias, `.env`, `dist`, cobertura, logs, archivos de SO/IDE; **no** ignorar los lockfiles).
- [x] F0-05 `.gitattributes` (LF), `.editorconfig` y `.nvmrc` (Node LTS acordado).
- [x] F0-06 `README.md` raíz con las secciones que exige la rúbrica (instalación local, despliegue en OCI y redeploy, endpoints, usuarios de prueba, quién hizo qué, datos de ejemplo), aún con marcadores "pendiente".
- [x] F0-07 `AGENTS.md` con las reglas inviolables (sección 1), el uso de skills (sección 2) y puntero a este plan.
- [x] F0-08 `.github/CODEOWNERS` (dueño: `@Patatapou`) y `.github/pull_request_template.md` (CI verde, sin secretos, tareas marcadas, probado, "qué debo poder explicar").

- [x] F0-09 Guiar las acciones manuales (bloques 🔧): `develop`, colaboradores, ajustes de merge, MongoDB local en las tres máquinas y confirmar el nombre del proyecto con el profesor. Bryan y Juan Hugo aceptaron; MongoDB verificado en los tres equipos.

- [x] F0-10 Registrar acciones manuales en 6.4, actualizar tablero y emitir PARADA; cierre administrativo realizado y pendientes externos conservados.

**Fase 1 — Backend base y CI (Maik)**

- [x] F1-01 Inicializar `backend/` (ESM, scripts `dev`, `start`, `test`, `lint`, campo `engines`) con la estructura `src/` de la rúbrica (app, server, config, routes, controllers, models, middleware, utils) y dependencias justificadas.
- [x] F1-02 Módulo de configuración único con variables validadas (entorno, puerto, URI de Mongo, secreto JWT ≥ 32 caracteres, expiración, origen del frontend, `trust proxy`); fallar rápido si faltan.
- [x] F1-03 `backend/.env.example` con la URI local `mongodb://127.0.0.1:27017/bolsa_empleo_itl` y explicación de cada variable.
- [x] F1-04 Separar `app` y `server`; conexión a MongoDB local con manejo de errores y cierre limpio.
- [x] F1-05 Middlewares globales: JSON con límite, **logger**, helmet, **CORS para el origen del frontend** (no abierto a todos), rate limit configurable y `trust proxy` configurable (sin él, tras Nginx todos los clientes parecerían la misma IP).
- [x] F1-06 **404 de rutas** y **manejador de errores** centralizado: validación → 400, no encontrado → 404, resto → 500 sin stack en producción; formato `{ message }`.
- [x] F1-07 `GET /api/health` (incluye estado de la conexión a Mongo).
- [x] F1-08 ESLint y Prettier.
- [x] F1-09 Pruebas (runner + Supertest + BD en memoria) con tests de humo: health y 404 JSON.
- [x] F1-10 `.github/workflows/ci.yml`: workflow ejecutado correctamente en GitHub para PRs a `develop`/`main` y push a esas ramas; job `backend` verificado.
- [x] F1-11 Acción manual: protecciones de rama con el check del backend configuradas.
- [x] F1-12 README del backend (cómo correrlo), tablero y PARADA.

**Fase 2 — Despliegue base en OCI (Maik)**

- [x] F2-01 `grill-me` sobre despliegue: forma de la instancia, subdominio, método de *redeploy*, dónde se compila el frontend; registrado en 6.3.
- [~] F2-02 Configuración de producción en el repo: script `start`, variables de producción documentadas en `.env.example`, `trust proxy` y origen permitido por CORS listos; queda pendiente integrar el frontend con API relativa.
- [x] F2-03 Plantillas en `deploy/`: configuración de PM2 y de Nginx (servir `dist`, *fallback* SPA, proxy `/api`), sin secretos y con marcadores.
- [x] F2-04 `docs/DESPLIEGUE.md`: primera instalación paso a paso para Rocky Linux con firewalld, SELinux, Node, Nginx, PM2, MongoDB y ruta legible por Nginx.
- [x] F2-05 Procedimiento de **redeploy** (compilar frontend localmente, sincronizar por SFTP, instalar dependencias de producción en OCI, reiniciar PM2) con respaldo y reversa; incluye el túnel SSH como alternativa si el puerto 80 falla.
- [x] F2-06 Guiar las acciones manuales M7–M13 con bloques 🔧 y registrar resultados en 6.4.
- [x] F2-07 Verificar: `pm2 status`, `mongod` y Nginx activos, `/api/health` por IP pública y supervivencia tras reinicio del servidor.
- [x] F2-08 Actualizar README (sección OCI), tablero y documentación base.

**Fase 3 — Autenticación y roles (Hugo)**
- [x] F3-01 Modelo Usuario: correo único en minúsculas, contraseña no seleccionable por defecto, rol `usuario`/`admin`, timestamps.
- [x] F3-02 Hash con bcrypt (costo 12) solo cuando la contraseña cambia; método para comparar.
- [x] F3-03 Esquemas de validación de registro y login (correo válido, contraseña mínima de 8, nombre acotado).
- [x] F3-04 `POST /auth/register`: rol forzado a `usuario`, correo duplicado con mensaje claro, devuelve token y usuario sin contraseña.
- [x] F3-05 `POST /auth/login`: mensaje genérico ante fallo, devuelve token y usuario.
- [x] F3-06 Middleware `auth` (token Bearer, verificación, carga del usuario, 401 uniforme) y `GET /auth/me`.
- [x] F3-07 Middleware de roles reutilizable (`permitirRoles`) con 403.
- [x] F3-08 Rate limit estricto para login y registro (configurable por entorno).
- [x] F3-09 Tests: registro, duplicado, validaciones, login correcto/incorrecto, `/me` con y sin token, token inválido/expirado, el rol no se eleva por registro, ninguna respuesta contiene la contraseña.
- [x] F3-10 Documentar auth en `docs/API.md`.
- [x] F3-11 Actualizar `.env.example`, tablero y PARADA.

**Fase 4 — CRUD de Vacantes (Hugo)**

- [x] F4-01 `grill-me` para confirmar catálogo final de modalidades/municipios y campos.
- [x] F4-02 Modelo Vacante con catálogos centralizados, referencia al autor e índices (modalidad, municipio, fecha, búsqueda).
- [x] F4-03 Esquemas de validación: crear, editar (campos permitidos) y query del listado (enums, `q`, `page`, `limit` con tope).
- [x] F4-04 `GET /vacantes`: solo activas, más recientes primero, **filtros modalidad y municipio combinables**, búsqueda de texto segura, paginación con total/página/páginas.
- [x] F4-05 `GET /vacantes/:id`: validar identificador, 404 si no existe, autor con datos mínimos.
- [x] F4-06 `POST /vacantes` protegido: autor desde el token, limpieza de espacios, rechazo de campos no permitidos.
- [x] F4-07 `PUT /vacantes/:id`: solo autor o admin, no se puede cambiar el autor, validación.
- [x] F4-08 `DELETE /vacantes/:id`: **solo admin** (usuario → 403, sin token → 401).
- [x] F4-09 `GET /catalogos` (modalidades y municipios válidos).
- [x] F4-10 Seed (`npm run seed`): 15 vacantes ficticias con sabor local + un **usuario y un admin de prueba** desde variables de entorno; se niega a correr en producción sin autorización.
- [x] F4-11 Tests: CRUD completo, permisos (usuario/admin/sin token), filtros solos y combinados, paginación, id inválido, entradas inválidas, inyección de operadores neutralizada.
- [x] F4-12 Verificar persistencia: reiniciar Node con Mongo arriba y comprobar que los datos siguen.
- [x] F4-13 Completar `docs/API.md` (rutas, parámetros, ejemplos de respuesta y errores) pensando en que Bryan lo consume.
- [x] F4-14 Actualizar tablero y PARADA.

**Fase 5 — Frontend base y sesión (Bryan)**

- [x] F5-01 Crear la app Vite React en `frontend/` con la estructura de la rúbrica (`components`, `pages`, `services/api.js`, `context`) y dependencias justificadas (router, cliente HTTP).
- [x] F5-02 `frontend/.env.example` con la URL del API.
- [x] F5-03 `services/api.js`: cliente centralizado, token Bearer en cada petición, errores normalizados a `message`, 401 → cerrar sesión.
- [x] F5-04 Dirección visual con `frontend-design`: paleta, tipografía, espaciados, tono acorde al ITL/Laguna; layout (navegación, contenedor, pie) y componentes base (botón, campo, select, tarjeta, insignia, spinner, estado vacío, mensaje de error). Aplicado con la skill instalada el 2026-12-13 (ver D23 y D28).
- [x] F5-05 Contexto de autenticación (iniciar/cerrar sesión, persistencia, rol disponible).
- [x] F5-06 Router con las rutas de 3.7 y ruta protegida (redirige a login recordando el destino).
- [x] F5-07 Página **Inicio**: qué problema resuelve y accesos al listado y al alta.
- [x] F5-08 Páginas **Login y Registro**: formularios controlados, validación en cliente y errores del servidor visibles.
- [x] F5-09 Página **404**.
- [x] F5-10 Job `frontend` en CI (instalación limpia, lint, build).
- [x] F5-11 Verificación visual con `agent-browser` (registro, login, logout, ruta protegida, URL inexistente, vista móvil). Recorrido completo en escritorio y vista móvil comprobada con un marco de 375 px (sin desbordes, navegación en dos filas y portada legible).
- [ ] F5-12 Acción manual: agregar el check `frontend` a las protecciones de rama (bloque 🔧).
- [x] F5-13 README del frontend, tablero y PARADA.

**Fase 6 — Frontend de vacantes (Bryan)**

- [x] F6-01 Funciones de `services/api.js` para vacantes y catálogos (`obtenerCatalogos`, `listarVacantes`, `obtenerVacante`, `crearVacante`, `eliminarVacante`).
- [x] F6-02 **Listado**: filas con título, empresa, municipio, modalidad, fecha y salario si existe (D30), con estados **loading, error con reintentar y vacío**.
- [x] F6-03 **Filtros** de modalidad y municipio (opciones desde `/catalogos`), búsqueda y botón "limpiar"; estado sincronizado con la URL (D29).
- [x] F6-04 Paginación con indicador de página actual y total (`limit=10`).
- [x] F6-05 **Detalle**: información completa, cómo postular, volver al listado conservando filtros y 404 amigable para ids inexistentes.
- [x] F6-06 **Alta** (ruta protegida): formulario **controlado**, validación en cliente con el mismo criterio del backend, errores por campo, bloqueo de doble envío, POST y **redirección al detalle** de la vacante creada.
- [x] F6-07 **Eliminar**: botón visible solo para admin (oculto para usuario), confirmación en línea; tras borrar, el listado se actualiza con aviso.
- [x] F6-08 Manejo de 401 (ir a login y volver al destino) y 403 (mensaje claro).
- [x] F6-09 Accesibilidad básica (etiquetas ligadas, foco visible, teclado, contraste) y responsive en móvil, tableta y escritorio; Lighthouse 1.0 en accesibilidad y buenas prácticas.
- [x] F6-10 Recorrido con el navegador integrado (equivalente a `agent-browser`) de listado, filtros, paginación, detalle, alta, borrado admin, 401/403 y vistas de 375/768 px.
- [x] F6-11 Pruebas de componentes críticos: Vitest 5 + Testing Library, 9 pruebas de listado, detalle y alta; `npm test` integrado en el job `frontend` de CI (D35).
- [x] F6-12 `grill-me` de cierre confirmado por Bryan («Sí, cierra la fase»), tablero actualizado y PARADA.

**Fase 7 — Integración, QA, README y demo (Maik + equipo)**

- [ ] F7-01 Auditar el contrato frontend-backend (campos, códigos de error, mensajes), **CORS** y variables de entorno en ambos proyectos.
- [ ] F7-02 Revisión de seguridad contra la checklist de la Unidad 5 (entradas, mínimo privilegio, helmet + CORS, rate limit, secretos, JWT fuerte, sin contraseñas ni stack) y `npm audit` en ambos.
- [ ] F7-03 Casos límite manuales: sin resultados, filtros combinados sin coincidencias, campos en el límite, token expirado, backend caído, recarga en rutas profundas.
- [ ] F7-04 Limpieza: sin `console.log` de depuración, código muerto ni TODOs sueltos; lint sin avisos.
- [ ] F7-05 **README completo**: instalación local, despliegue en OCI y redeploy, endpoints, usuarios de prueba (sin contraseñas), **quién hizo qué**, datos de ejemplo.
- [ ] F7-06 **Redeploy final** desde `main` y flujo completo **desde la IP pública**: login, listar, filtrar, crear, eliminar como admin y rechazo como usuario.
- [ ] F7-07 Evidencia de infraestructura para la demo: `pm2 status`, Nginx y `mongod` activos, ping a Mongo.
- [ ] F7-08 `docs/DEMO.md` con el guion de ≤5 min y **ensayo cronometrado con los tres**; ronda de preguntas de comprensión (`grill-me`): cada integrante explica el flujo completo.
- [ ] F7-09 **Checklist de entrega**: repo sin `.env` ni `node_modules`; README; IP pública; usuario y admin de prueba por canal privado; nombre del proyecto (Bolsa de empleo ITL / Laguna) y nombres.
- [ ] F7-10 Autoevaluación con la rúbrica de 100 puntos: cumple el mínimo de 70, flujo feliz y app accesible en OCI.
- [ ] F7-11 Actualizar tablero y emitir PARADA (PR final `develop → main`).

**Fase 8 — Extras y plus (OPCIONAL)**

- [ ] F8-01 E1 (plus): edición (PUT) desde la UI.
- [ ] F8-02 E2 (plus): colección Postman/Thunder con las rutas del API.
- [ ] F8-03 E3: HTTPS con el subdominio (abrir 443) y renovación automática.
- [ ] F8-04 E4: "Mis vacantes" (endpoint + página).
- [ ] F8-05 E5: refresh token con cookie HttpOnly.
- [ ] F8-06 Actualizar documentación, tablero y PARADA.

### 6.3 Registro de decisiones

*(El ejecutor las completa tras `grill-me`. Los valores propuestos son los de la sección 3 hasta que se confirmen.)*

| #   | Decisión                                                                                                       | Valor acordado                                                                                                                                      | Fecha      | Confirmó   |
| --- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------- |
| D1  | Municipios del catálogo                                                                                        | Torreón, Gómez Palacio, Lerdo, Matamoros, Francisco I. Madero y San Pedro                                                                         | 2026-12-11 | Jose Miguel |
| D2  | Campos de Vacante                                                                                               | Título, empresa, descripción, modalidad, municipio, salario opcional, requisitos opcionales, contacto/forma de postular, activa y autor del token | 2026-12-11 | Jose Miguel |
| D3  | Quién puede publicar                                                                                           | Cualquier usuario registrado; PUT para autor/admin; DELETE sólo admin                                                                              | 2026-12-11 | Jose Miguel |
| D4  | Estilo visual / paleta                                                                                          | Identidad institucional moderna ITL/Laguna, textos en español; paleta exacta en Fase 5; evitar exceso de tarjetas y contenedores                   | 2026-12-11 | Jose Miguel |
| D5  | Expiración del token                                                                                           | 1 día                                                                                                                                              | 2026-12-11 | Jose Miguel |
| D6  | MongoDB en desarrollo: instalación nativa o Docker (por persona)                                               | Instalación nativa; no Docker                                                                                                                      | 2026-12-11 | Jose Miguel |
| D7  | Validación en el cliente: propia o con Zod; alcance de pruebas                                                 | Zod en backend y frontend; Vitest + Supertest + mongodb-memory-server; frontend sin suite obligatoria inicialmente                                  | 2026-12-11 | Jose Miguel |
| D8  | Forma de la instancia OCI (SO, arquitectura, CPU con AVX, RAM, disco, swap) | Rocky Linux 9.9, x86_64, 2 CPU, 764 MiB RAM, 4 GiB swap, 39 GiB disponibles y AVX; se acepta la limitación de memoria | 2026-12-11 | Jose Miguel |
| D9  | Método de publicación y si Webmin se usa o no | SFTP con llave SSH, sincronización manual local → OCI; no se usará GitHub para transferir al servidor | 2026-12-11 | Jose Miguel |
| D10 | Dónde se compila el frontend (servidor o fuera) | Localmente; se transfiere `frontend/dist` por SFTP para evitar consumir la RAM limitada de OCI | 2026-12-11 | Jose Miguel |
| D11 | Subdominio asignado por el profesor | Pendiente; mientras tanto se usará la IP pública | 2026-12-11 | Jose Miguel |
| D12 | Fecha de entrega y fecha/hora de la demo                                                                        | Martes 15 de diciembre de 2026 a las 19:00; entrega y demo                                                                                          | 2026-12-11 | Jose Miguel |
| D13 | Formato de respuestas de auth | `{ token, usuario }` en register/login y `{ usuario }` en `/auth/me`, con claves en español; id como string | 2026-12-12 | Juan Hugo |
| D14 | Rate limit de auth | 10 intentos / 15 min, configurable con `AUTH_RATE_LIMIT_WINDOW_MS` y `AUTH_RATE_LIMIT_MAX` | 2026-12-12 | Juan Hugo |
| D15 | Librerías de auth | `bcrypt@6.0.0` (costo 12, binario nativo verificado en Node 26) y `jsonwebtoken@9.0.3`; sin fallback a bcryptjs | 2026-12-12 | Juan Hugo |
| D16 | Campos de contacto y salario | Un solo `contacto` obligatorio de 5 a 300 caracteres; `salario` numérico opcional (entero ≥ 0) y `requisitos` de texto opcional | 2026-12-12 | Juan Hugo |
| D17 | Semántica del PUT | Actualización parcial: solo los campos enviados, al menos uno; el autor nunca se puede cambiar | 2026-12-12 | Juan Hugo |
| D18 | Tipo de borrado | Físico (`findByIdAndDelete`); las vacantes inactivas permanecen ocultas del listado y del detalle | 2026-12-12 | Juan Hugo |
| D19 | Búsqueda `q` | Parcial en título/empresa/descripción con regex escapado e insensible a mayúsculas; sin índice `$text` | 2026-12-12 | Juan Hugo |
| D20 | Listado y paginación | Solo activas, orden `createdAt` descendente; `page` desde 1 y `limit` de 1 a 50 (10 por defecto); detalle inactivo → 404 | 2026-12-12 | Juan Hugo |
| D21 | Seed de ejemplo | 15 vacantes ficticias; usuario/admin desde `SEED_*`; idempotente; bloqueado en producción salvo `SEED_ALLOW_PRODUCTION=true` | 2026-12-12 | Juan Hugo |
| D22 | Defensa ante inyección en query | Esquema Zod estricto para el query del listado: parámetros desconocidos u operadores (`modalidad[$ne]`) → 400 | 2026-12-12 | Juan Hugo |
| D23 | Identidad visual del frontend | Azul institucional `#0a2342`, ladrillo lagunero `#a83e1c` y papel de cal `#f2f1ea`; tipografía **Archivo Variable** (ejes peso/ancho) auto-hospedada con `@fontsource-variable/archivo@5.3.1` (OFL-1.1); franja de municipios como única pieza de énfasis | 2026-12-13 | Bryan |
| D24 | Cliente HTTP del frontend | Axios `1.22` centralizado en `services/api.js`, con interceptor de `Authorization: Bearer`, errores normalizados a `ErrorApi { message, estado }` y URL por `VITE_API_URL` (`http://localhost:3000/api` en local, `/api` tras Nginx) | 2026-12-13 | Bryan |
| D25 | Persistencia de sesión | Token y usuario en `localStorage`; al recargar se valida con `GET /auth/me`; cualquier `401` cierra sesión y redirige a `/login` recordando el destino | 2026-12-13 | Bryan |
| D26 | Rutas del frontend en la Fase 5 | Se habilitan `/`, `/login`, `/registro`, `/vacantes/nueva` (protegida) y 404; `/vacantes` y el detalle llegan en la Fase 6 y hoy muestran la 404 propia | 2026-12-13 | Bryan |
| D27 | Dependencias del frontend | React `19.3.1`, React Router `7.18.7`, Axios `1.22.0`, Vite `8.4.2`, ESLint `10.17.0` y `@fontsource-variable/archivo 5.3.1` (OFL-1.1, fuente auto-hospedada); versiones comprobadas en el registro de npm | 2026-12-13 | Bryan |
| D28 | Revisión de diseño con `frontend-design` | Se eliminan los indicios de diseño plantilla que marcó la skill: sin etiquetas en MAYÚSCULAS con tracking, sin resaltar una sola palabra del titular, sin rejilla de tarjetas idénticas, sin viñetas con puntos medios ni flechas en botones. Se conserva la paleta acordada y se añade Archivo Variable auto-hospedada | 2026-12-13 | Bryan |
| D29 | Estado del listado | Filtros (`modalidad`, `municipio`), búsqueda `q` y `page` viven en la URL con `useSearchParams`; `limit=10`; cambiar un filtro reinicia a la página 1 y «Limpiar» borra todos los parámetros | 2026-12-13 | Bryan |
| D30 | Presentación del listado | Filas en lugar de tarjetas idénticas, con título, empresa, descripción recortada, municipio, modalidad, fecha y salario; resumen «Mostrando X–Y de Z» y paginación Anterior/Siguiente | 2026-12-13 | Bryan |
| D31 | Detalle y regreso | Ficha completa con descripción, requisitos, salario y forma de postular; «Volver al listado» conserva los filtros vía `state.desde`, validado a rutas internas; id inexistente muestra una 404 amigable | 2026-12-13 | Bryan |
| D32 | Alta de vacante | `/vacantes/nueva` deja de ser provisional: formulario controlado con `useState`, validación espejo del backend, errores por campo, bloqueo de doble envío y redirección al detalle creado | 2026-12-13 | Bryan |
| D33 | Borrado y permisos | Solo admin ve «Eliminar vacante», con confirmación en línea (sin `window.confirm`); al borrar vuelve al listado con aviso de éxito; 403 muestra alerta y 401 lleva a login recordando el destino | 2026-12-13 | Bryan |
| D34 | Catálogos y formato | `useCatalogos` cachea `GET /catalogos` a nivel de módulo; Inicio usa un respaldo estático si falla y el listado/alta muestran error con reintento; fechas con `Intl.DateTimeFormat('es-MX')` y salario con `Intl.NumberFormat` en MXN | 2026-12-13 | Bryan |
| D35 | Pruebas del frontend | Vitest `5.1.2` + Testing Library (`@testing-library/react 16.3.3`, `jest-dom 8.0.0`, `user-event 14.6.15`) con `jsdom 31.3.0`; 9 pruebas de listado, detalle y alta; `npm test` agregado al job `frontend` de CI | 2026-12-13 | Bryan |
| D36 | Accesibilidad y responsive | Etiquetas ligadas, foco visible, foco al primer error y contraste corregido en fechas; nombre accesible de la marca coincidente con su texto visible; Lighthouse 1.0 en accesibilidad y buenas prácticas; verificado a 375, 768 y escritorio sin desbordes | 2026-12-13 | Bryan |
| D37 | Pasada visual posterior (autorizada) | Portada con mapa SVG propio de la Comarca, sello institucional, datos de catálogo y jerarquía tipográfica; listado con panel de filtros, filas con iniciales y «A convenir» cuando falta salario; detalle con CTA de correo; alta con panel de consejos; acceso en dos columnas y envío a ancho completo; pie en columnas. Se movieron las media queries al final del CSS para que los estilos base no anularan el responsive. Sin recursos generados por IA (generación de imágenes no disponible); ilustraciones y patrones son SVG propios | 2026-12-14 | Bryan |

### 6.4 Acciones manuales pendientes

| #   | Acción                                                                         | Fase | Responsable                   | Estado                                              |
| --- | ------------------------------------------------------------------------------- | ---- | ----------------------------- | --------------------------------------------------- |
| M1  | Crear rama `develop` desde `main`                                           | 0    | Jose Miguel                   | ✅                                                  |
| M2  | Invitar a Bryan y Juan Hugo como colaboradores | 0 | Jose Miguel | ✅ |
| M3  | Ajustes de merge (solo merge commit, sin auto-borrado de ramas) | 0 | Jose Miguel | ✅ |
| M4  | MongoDB local instalado y verificado (`ok: 1`) en las 3 máquinas             | 0    | Jose Miguel, Juan Hugo, Bryan | ✅ |
| M5  | Confirmar con el profesor el nombre del proyecto y registrar nombres            | 0    | Jose Miguel                   | ✅                                                  |
| M6  | Protecciones de rama con check `backend` | 1 | Jose Miguel | ✅ |
| M7  | Reglas de red de Oracle: TCP 22 y 80 (no abrir 27017 ni 10000) | 2 | Jose Miguel | ✅ |
| M8  | Conocer la instancia (SO, arquitectura, AVX, RAM, swap) | 2 | Jose Miguel | ✅ |
| M9  | Instalar Git, Node LTS, Nginx, PM2 y MongoDB; `firewalld` abierto a HTTP | 2 | Jose Miguel | ✅ |
| M10 | Usuario no root, ruta legible por Nginx y SELinux configurado | 2 | Jose Miguel | ✅ |
| M11 | Transferir el proyecto por SFTP y crear `.env` de producción en el servidor | 2 | Jose Miguel | ✅ |
| M12 | PM2 con arranque automático y Nginx con proxy `/api` | 2 | Jose Miguel | ✅ |
| M13 | Probar por IP pública (y documentar túnel SSH de respaldo) | 2 | Jose Miguel | ✅ |
| M14 | Redeploy tras cada fase que llega a `main`                                    | 3–7 | Maik                          | ⬜                                                  |
| M15 | Agregar check `frontend` a las protecciones                                   | 5    | Maik                          | 🟨 Job creado en CI; ahora ejecuta lint, test y build; falta el primer run y agregarlo a las protecciones |
| M16 | Ensayo de demo con los tres y entrega (IP, usuarios por canal privado, nombres) | 7    | Maik + equipo                 | ⬜                                                  |
| M17 | (Opcional) Subdominio y HTTPS                                                   | 8    | Maik                          | ⬜                                                  |
| M18 | Agregar `SEED_USER_*` y `SEED_ADMIN_*` al `.env` local y correr `npm run seed`  | 4    | Juan Hugo                     | ⬜                                                  |

### 6.5 Bitácora de fases

| Fase | Responsable | Fecha de cierre | PR a develop | PR a main | Notas |
| ---- | ----------- | --------------- | ------------ | --------- | ----- |
| 0 | Jose Miguel | 2026-12-11 | Integrada en develop | Integrada en main | Andamiaje completado; colaboradores y MongoDB local verificados. |
| 1 | Jose Miguel | 2026-12-11 | Integrada en develop | Integrada en main | Backend base, CI, lint, pruebas, health check y protección de ramas completados. |
| 3 | Juan Hugo | 2026-12-12 | Integrada en develop (PR #6) | — pendiente | Modelo Usuario, bcrypt costo 12, JWT 1 día, `/auth/me`, `permitirRoles`, rate limit de auth y `docs/API.md`. Verificado: lint limpio, formato Prettier y 20 tests en verde (2 de base + 18 de auth). Verificado también con Mongo local real (base temporal `bolsa_empleo_itl_smoke_auth`): health `connected`, registro 201, login 200, `/me` 200 y login incorrecto 401. Falta que Maik redespliegue (M14). |
| 4 | Juan Hugo | 2026-12-12 | — pendiente | — pendiente | Modelo Vacante, catálogos, validaciones Zod, CRUD con permisos, búsqueda/filtros/paginación, `GET /catalogos`, seed de 15 vacantes y contrato completo en `docs/API.md`. Verificado: lint y Prettier limpios, 56 tests en verde (2 base + 18 auth + 36 vacantes); seed idempotente en base temporal `bolsa_empleo_itl_smoke_seed`; API real con Mongo local: health `connected`, listado/paginación/filtros/búsqueda correctos, inyección `modalidad[$ne]` → 400, crear 201, editar 200, DELETE usuario 403 y admin 204; los datos persistieron entre procesos. Falta commit/PR de Juan Hugo y redeploy (M14). |
| 5 | Bryan | 2026-12-13 | — pendiente | — pendiente | SPA Vite + React Router con `components`, `pages`, `services/api.js`, `context` y `styles`; identidad visual revisada con `frontend-design` (azul institucional, ladrillo lagunero y papel de cal; Archivo Variable auto-hospedada); sesión con `localStorage` validada contra `/auth/me`; Inicio, Login, Registro, 404 y ruta protegida `/vacantes/nueva` con aviso temporal; job `frontend` en CI. Verificado: `npm run lint` sin errores, `npm run build` correcto (332 kB JS / 13 kB CSS) y recorrido real con navegador integrado sobre API + Mongo locales: registro 201 → Inicio, sesión persistente tras recargar (1 llamada a `/auth/me`), 404 propia en `/vacantes`, redirección a `/login` y regreso a `/vacantes/nueva`, `401` con mensaje "Credenciales inválidas" y vista móvil a 375 px sin desbordes. Falta commit/PR de Bryan y M15. |
| 6 | Bryan | 2026-12-13 | — pendiente | — pendiente | Listado en filas con filtros, búsqueda y paginación en la URL; detalle con regreso que conserva filtros y 404 amigable; alta real con validación y redirección al detalle; borrado admin con confirmación en línea. Verificado: `npm run lint` sin errores; `npm test` 9/9 en 3 archivos; `npm run build` correcto (351.82 kB JS / 18.94 kB CSS); recorrido real con API y Mongo locales: 15 vacantes, filtros y búsqueda con los resultados esperados, página 2, estado vacío, detalle con salario y contacto, alta 201 y detalle creado, DELETE usuario 403, sin token 401, borrado admin 204 con aviso y listado de nuevo en 15, 401 en ruta protegida con `desde` y regreso, Lighthouse 1.0 en accesibilidad y buenas prácticas y 375/768 px sin desbordes. El admin y la vacante de prueba se eliminaron; el seed quedó intacto. Falta commit/PR de Bryan. |

### 6.6 Riesgos y criterio de recorte

| Riesgo                                                               | Mitigación                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Se acaba el tiempo (1 semana)                                        | Orden de recorte: primero Fase 8; **nunca** se recorta nada obligatorio de la rúbrica (CRUD, roles, filtros, despliegue, demo)                                                                                                                                           |
| El trabajo lineal consume la semana en relevos                       | Acordar horarios de relevo; Maik adelanta la infraestructura en paralelo; si hiciera falta, Bryan y Hugo podrían trabajar a la vez en carpetas distintas (`frontend/` y `backend/`) siempre que el tablero del plan lo actualice solo Maik; requiere autorización de Maik |
| Dejar el despliegue para el final                                    | Fase 2 temprana y redeploy tras cada fase que llega a `main`                                                                                                                                                                                                                  |
| Solo uno "sabe" el proyecto (la rúbrica lo penaliza)                | "Lo que debes poder explicar" en cada PARADA y ensayo de demo con los tres en la Fase 7                                                                                                                                                                                         |
| MongoDB no corre en la instancia (poca RAM, falta AVX, arquitectura) | Comprobarlo en M8 desde el día 1; usar swap; evaluar opciones antes de depender de ello                                                                                                                                                                                        |
| Nginx no lee los archivos o no llega a Node (SELinux, `/home`)     | Ruta legible por Nginx, contexto SELinux correcto y permiso de red para el proxy; no desactivar SELinux                                                                                                                                                                         |
| Rate limit detrás de Nginx bloquea a todos (misma IP)               | `trust proxy` configurable y probado en la Fase 2                                                                                                                                                                                                                             |
| Recargar en `/vacantes/:id` da 404 en producción                  | *Fallback* a `index.html` en Nginx, verificado en la Fase 2 y 7                                                                                                                                                                                                             |
| El puerto 80 falla el día de la demo                                | Túnel SSH documentado como alternativa                                                                                                                                                                                                                                         |
| Secretos subidos al repo                                             | `.gitignore` desde Fase 0; revisar `git diff` y `git status` antes de cada `git add .`; si se sube uno, **rotarlo de inmediato**                                                                                                                                  |
| Paquetes inexistentes o dudosos sugeridos por la IA                  | Verificar con `npm view` y justificar cada dependencia                                                                                                                                                                                                                        |
| CI inestable por la BD de pruebas                                    | Plan B: servicio de MongoDB dentro del workflow                                                                                                                                                                                                                                 |
| Diferencias de finales de línea entre equipos                       | `.gitattributes` y `.editorconfig` desde Fase 0                                                                                                                                                                                                                             |
| El agente "se pasa" del alcance                                      | Reglas 1.6 y 1.7, `grill-me` y revisión de `git diff` por el humano antes de cada commit                                                                                                                                                                                   |
| Webmin expuesto a internet                                           | No abrir 10000; restringir por IP o túnel SSH; la rúbrica no lo requiere                                                                                                                                                                                                      |





