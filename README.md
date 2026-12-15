# Bolsa de empleo ITL / Laguna

Aplicación web para consultar, publicar y administrar vacantes de empleo de la
región Laguna.

## Qué contiene el proyecto

Es un monorepo con:

- **Backend:** API REST en Node.js, Express y MongoDB con Mongoose.
- **Frontend:** SPA en React, Vite y React Router.
- **Autenticación:** registro, login, JWT y roles `usuario`/`admin`.
- **Despliegue:** Rocky Linux en OCI, MongoDB local, PM2 y Nginx.

## Estructura principal

```text
backend/
├── src/
│   ├── config/          Configuración y conexión a MongoDB
│   ├── controllers/     Lógica de las peticiones
│   ├── middleware/      Autenticación, validación y errores
│   ├── models/          Modelos Usuario y Vacante
│   ├── routes/          Rutas de la API
│   ├── scripts/         Seed de datos de prueba
│   └── utils/           Esquemas y utilidades
├── tests/
├── .env.example
└── package.json

frontend/
├── src/
│   ├── components/      Componentes reutilizables
│   ├── context/         Sesión y autenticación
│   ├── pages/           Pantallas de la aplicación
│   ├── services/        Cliente HTTP del API
│   └── styles/           Identidad visual y estilos
├── .env.example
└── package.json

deploy/                   Plantillas de PM2, Nginx y SFTP
docs/API.md               Documentación ampliada del API
docs/DESPLIEGUE.md        Instalación y redeploy en OCI
Plan_Implementacion_Proyecto.md
```

## Cómo funciona

1. El usuario consulta vacantes públicas.
2. Puede filtrar por modalidad, municipio o texto.
3. Un usuario registrado puede publicar y editar sus propias vacantes.
4. Un administrador puede editar o eliminar cualquier vacante.
5. El frontend envía las peticiones al backend mediante Axios.
6. El backend valida los datos, autentica con JWT y guarda la información en MongoDB.
7. En producción, Nginx sirve el frontend y redirige `/api` hacia la API de Node.

## Ejecución local

### Requisitos

- Node.js 26 LTS.
- MongoDB local.
- npm.

### Backend

Crear `backend/.env` a partir de `backend/.env.example`. El archivo es local y
no debe subirse al repositorio.

```bash
cd backend
npm ci
npm run seed
npm run dev
```

La API local queda disponible en:

```text
http://localhost:3000/api
```

El seed crea vacantes ficticias y usuarios de prueba usando las variables
`SEED_USER_*` y `SEED_ADMIN_*` del `.env` local.

### Frontend

Crear `frontend/.env` a partir de `frontend/.env.example`:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

Después:

```bash
cd frontend
npm ci
npm run dev
```

La aplicación local queda disponible en:

```text
http://localhost:5173
```

## Build y producción

Para producción, el frontend debe compilarse con el API relativo al mismo origen:

```dotenv
VITE_API_URL=/api
```

Build local:

```bash
cd frontend
npm ci
npm run lint
npm test
npm run build
```

El directorio generado `frontend/dist` se transfiere por SFTP a OCI. No se
transfieren `node_modules`, `.env` ni llaves privadas.

En OCI:

```bash
cd /var/www/bolsa-empleo-itl/backend
npm ci --omit=dev
pm2 restart bolsa-empleo-api --update-env
pm2 save
sudo nginx -t
sudo systemctl reload nginx
```

La documentación detallada está en [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md).

## API

Base local:

```text
http://localhost:3000/api
```

Producción actual:

```text
http://150.230.165.37/api
```

| Método | Endpoint | Acceso |
|---|---|---|
| `GET` | `/health` | Público |
| `POST` | `/auth/register` | Público |
| `POST` | `/auth/login` | Público |
| `GET` | `/auth/me` | Autenticado |
| `GET` | `/catalogos` | Público |
| `GET` | `/vacantes` | Público |
| `GET` | `/vacantes/:id` | Público |
| `POST` | `/vacantes` | Autenticado |
| `PUT` | `/vacantes/:id` | Autor o admin |
| `DELETE` | `/vacantes/:id` | Sólo admin |

### Filtros de vacantes

```text
GET /vacantes?modalidad=remoto
GET /vacantes?municipio=Torreón
GET /vacantes?q=desarrollador
GET /vacantes?page=1&limit=10
```

Las peticiones autenticadas deben incluir:

```http
Authorization: Bearer <token>
```

La documentación completa, con cuerpos, respuestas y códigos de error, está en
[`docs/API.md`](docs/API.md).

## Seguridad y archivos locales

- No subir `.env`, contraseñas, tokens ni llaves SSH.
- No subir `node_modules` ni archivos de build generados localmente salvo `dist`
  cuando se realice una transferencia manual a OCI.
- Las contraseñas se almacenan únicamente como hashes bcrypt.
- El rol y el autor de una vacante no se aceptan como información confiable del
  cliente.
