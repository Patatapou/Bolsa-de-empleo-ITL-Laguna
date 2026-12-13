# API — Bolsa de empleo ITL / Laguna

API REST en Express (ESM) sobre MongoDB local con Mongoose.

- **Base local:** `http://localhost:3000/api`
- **Formato:** todas las respuestas son JSON.
- **Errores:** siempre con la forma `{ "message": "..." }` y el código HTTP correcto.
- **Autenticación:** `Authorization: Bearer <token>`. El token expira en **1 día**.
- **Roles:** `usuario` (por defecto) y `admin`. El registro **siempre** crea `usuario`.

## Límites de peticiones

| Ámbito | Valor por defecto | Variables |
|---|---|---|
| Global | 100 peticiones / 15 min | `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX` |
| Login y registro | 10 intentos / 15 min | `AUTH_RATE_LIMIT_WINDOW_MS`, `AUTH_RATE_LIMIT_MAX` |

Al exceder el límite: `429` con `{ "message": "Demasiados intentos. Inténtalo más tarde." }`.

---

## `GET /health`

Público. Estado del servicio y de MongoDB.

**200**

```json
{
  "status": "ok",
  "database": "connected"
}
```

`database` puede ser `connected`, `disconnected`, `connecting` o `disconnecting`.

---

## `POST /auth/register`

Público. Crea una cuenta con rol `usuario`. Si el cuerpo incluye `rol`, se ignora.

**Cuerpo**

```json
{
  "nombre": "María López",
  "correo": "maria@example.com",
  "contrasena": "secreta123"
}
```

Reglas: `nombre` de 2 a 80 caracteres, `correo` válido (se normaliza a minúsculas y sin espacios), `contrasena` de 8 a 72 caracteres.

**201**

```json
{
  "token": "<jwt>",
  "usuario": {
    "id": "6750f0c2a1b2c3d4e5f60718",
    "nombre": "María López",
    "correo": "maria@example.com",
    "rol": "usuario",
    "createdAt": "2026-12-12T18:00:00.000Z",
    "updatedAt": "2026-12-12T18:00:00.000Z"
  }
}
```

**Errores**

| Código | `message` |
|---|---|
| `400` | Mensaje de validación (por ejemplo `El correo no es válido`) |
| `409` | `Ya existe una cuenta con ese correo` |

---

## `POST /auth/login`

Público. Devuelve token y usuario.

**Cuerpo**

```json
{
  "correo": "maria@example.com",
  "contrasena": "secreta123"
}
```

**200**

```json
{
  "token": "<jwt>",
  "usuario": {
    "id": "6750f0c2a1b2c3d4e5f60718",
    "nombre": "María López",
    "correo": "maria@example.com",
    "rol": "usuario",
    "createdAt": "2026-12-12T18:00:00.000Z",
    "updatedAt": "2026-12-12T18:00:00.000Z"
  }
}
```

**Errores**

| Código | `message` |
|---|---|
| `400` | Mensaje de validación |
| `401` | `Credenciales inválidas` (mismo mensaje para correo inexistente o contraseña incorrecta) |

Ninguna respuesta incluye la contraseña ni su hash.

---

## `GET /auth/me`

Requiere `Authorization: Bearer <token>`.

**200**

```json
{
  "usuario": {
    "id": "6750f0c2a1b2c3d4e5f60718",
    "nombre": "María López",
    "correo": "maria@example.com",
    "rol": "usuario",
    "createdAt": "2026-12-12T18:00:00.000Z",
    "updatedAt": "2026-12-12T18:00:00.000Z"
  }
}
```

**Errores**

| Código | `message` |
|---|---|
| `401` | `No autorizado` (sin token, token inválido, expirado o usuario inexistente) |

---

## `GET /vacantes`

Público. Lista **solo vacantes activas**, de la más reciente a la más antigua.

**Parámetros de consulta (todos opcionales)**

| Parámetro  | Tipo    | Reglas |
|---|---|---|
| `modalidad` | texto | `presencial`, `remoto` o `híbrido` |
| `municipio` | texto | Uno del catálogo (`GET /catalogos`) |
| `q`         | texto   | Búsqueda parcial en título, empresa y descripción; máximo 80 caracteres |
| `page`      | entero  | ≥ 1, por defecto `1` |
| `limit`     | entero  | De 1 a 50, por defecto `10` |

Los filtros `modalidad` y `municipio` se pueden combinar. Cualquier parámetro desconocido (por ejemplo `modalidad[$ne]=remoto`) responde `400` para neutralizar la inyección de operadores de MongoDB.

**200**

```json
{
  "vacantes": [
    {
      "id": "6750f0c2a1b2c3d4e5f60720",
      "titulo": "Desarrollador Full Stack",
      "empresa": "Tecnología Lagunera",
      "descripcion": "Construye aplicaciones web con React, Node.js y MongoDB.",
      "modalidad": "remoto",
      "municipio": "Torreón",
      "salario": 22000,
      "requisitos": "Experiencia con JavaScript.",
      "contacto": "empleos@tecnolagunera.mx",
      "activa": true,
      "autor": {
        "id": "6750f0c2a1b2c3d4e5f60718",
        "nombre": "María López"
      },
      "createdAt": "2026-12-12T18:00:00.000Z",
      "updatedAt": "2026-12-12T18:00:00.000Z"
    }
  ],
  "total": 15,
  "pagina": 1,
  "limite": 10,
  "paginas": 2
}
```

`salario` y `requisitos` se omiten cuando no se capturaron. `autor` solo expone `id` y `nombre`.

**Errores**

| Código | `message` |
|---|---|
| `400` | Mensaje de validación (por ejemplo `El límite no puede superar 50`) |

---

## `GET /vacantes/:id`

Público. Devuelve el detalle de una vacante activa.

**200**

```json
{
  "vacante": {
    "id": "6750f0c2a1b2c3d4e5f60720",
    "titulo": "Desarrollador Full Stack",
    "empresa": "Tecnología Lagunera",
    "descripcion": "Construye aplicaciones web con React, Node.js y MongoDB.",
    "modalidad": "remoto",
    "municipio": "Torreón",
    "salario": 22000,
    "requisitos": "Experiencia con JavaScript.",
    "contacto": "empleos@tecnolagunera.mx",
    "activa": true,
    "autor": { "id": "6750f0c2a1b2c3d4e5f60718", "nombre": "María López" },
    "createdAt": "2026-12-12T18:00:00.000Z",
    "updatedAt": "2026-12-12T18:00:00.000Z"
  }
}
```

**Errores**

| Código | `message` |
|---|---|
| `404` | `Vacante no encontrada` (id inválido, inexistente o vacante inactiva) |

---

## `POST /vacantes`

Requiere `Authorization: Bearer <token>`. Cualquier usuario registrado puede publicar.

**Cuerpo**

```json
{
  "titulo": "Desarrollador Full Stack",
  "empresa": "Tecnología Lagunera",
  "descripcion": "Construye aplicaciones web con React, Node.js y MongoDB.",
  "modalidad": "remoto",
  "municipio": "Torreón",
  "salario": 22000,
  "requisitos": "Experiencia con JavaScript.",
  "contacto": "empleos@tecnolagunera.mx",
  "activa": true
}
```

Reglas: `titulo` y `empresa` de 1 a 120 caracteres; `descripcion` de 1 a 2000; `contacto` de 5 a 300; `requisitos` máximo 1000; `salario` entero ≥ 0; `modalidad` y `municipio` del catálogo; `activa` opcional (`true` por defecto). `salario` y `requisitos` aceptan cadena vacía y se guardan como ausentes. El **autor siempre sale del token**; enviar `autor` en el cuerpo responde `400`.

**201**

```json
{
  "vacante": {
    "id": "6750f0c2a1b2c3d4e5f60720",
    "titulo": "Desarrollador Full Stack",
    "autor": { "id": "6750f0c2a1b2c3d4e5f60718", "nombre": "María López" },
    "activa": true,
    "createdAt": "2026-12-12T18:00:00.000Z",
    "updatedAt": "2026-12-12T18:00:00.000Z"
  }
}
```

La respuesta incluye todos los campos de la vacante; aquí se muestran algunos.

**Errores**

| Código | `message` |
|---|---|
| `400` | Mensaje de validación o `Campos no permitidos: autor` |
| `401` | `No autorizado` |

---

## `PUT /vacantes/:id`

Requiere `Authorization: Bearer <token>`. Solo el **autor** de la vacante o un **admin**. Es una actualización **parcial**: envía solo los campos que cambian.

**Cuerpo (ejemplo)**

```json
{
  "titulo": "Desarrollador Full Stack Senior",
  "activa": false
}
```

Acepta los mismos campos y reglas que `POST /vacantes`, todos opcionales, pero exige al menos uno. No se puede cambiar el `autor`.

**200** devuelve `{ "vacante": { ... } }` con la vacante actualizada.

**Errores**

| Código | `message` |
|---|---|
| `400` | Mensaje de validación, `Envía al menos un campo para actualizar` o `Campos no permitidos: autor` |
| `401` | `No autorizado` |
| `403` | `No tienes permiso para editar esta vacante` |
| `404` | `Vacante no encontrada` |

---

## `DELETE /vacantes/:id`

Requiere `Authorization: Bearer <token>` con rol **admin**. Un usuario normal recibe `403`.

**204** sin cuerpo.

**Errores**

| Código | `message` |
|---|---|
| `401` | `No autorizado` |
| `403` | `No tienes permiso para realizar esta acción` |
| `404` | `Vacante no encontrada` |

---

## `GET /catalogos`

Público. Valores válidos para los formularios y filtros.

**200**

```json
{
  "modalidades": ["presencial", "remoto", "híbrido"],
  "municipios": [
    "Torreón",
    "Gómez Palacio",
    "Lerdo",
    "Matamoros",
    "Francisco I. Madero",
    "San Pedro"
  ]
}
```

---

## Datos de ejemplo (`npm run seed`)

El seed crea o actualiza un usuario y un admin de prueba a partir de `SEED_USER_EMAIL`, `SEED_USER_PASSWORD`, `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`, además de **15 vacantes ficticias** de la Comarca Lagunera.

- Es idempotente: vuelve a correrlo sin duplicar las vacantes.
- Se niega a ejecutarse con `NODE_ENV=production` salvo que se defina `SEED_ALLOW_PRODUCTION=true` con autorización de Maik.
- Las contraseñas nunca se muestran completas en la salida.

---

## Códigos de error

| Código | Significado |
|---|---|
| `400` | Datos inválidos (validación) |
| `401` | No autenticado o credenciales inválidas |
| `403` | Autenticado sin permiso para la acción |
| `404` | Recurso o ruta inexistente |
| `409` | Conflicto (correo ya registrado) |
| `429` | Demasiadas peticiones |
| `500` | Error interno (sin stack en producción) |

---

## Notas para el frontend

1. Guarda el `token` y envíalo como `Authorization: Bearer <token>` en cada petición.
2. Un `401` significa sesión inválida o expirada: cierra sesión y manda a `/login`.
3. Un `403` significa que el usuario no tiene permiso: muestra un mensaje claro.
4. Los formularios de login y registro deben ser **controlados** con `useState` y mostrar `message` cuando el API responda con error.
5. Los formularios de vacantes también son **controlados**; usa `GET /catalogos` para llenar los `select` de modalidad y municipio.
6. El listado solo muestra vacantes activas. Tras crear una vacante, redirige a su detalle usando el `id` de la respuesta.
7. El botón **Eliminar** solo debe mostrarse a usuarios con rol `admin`; aun así, el servidor valida el rol con un `403`.
8. En el detalle, un `404` significa que la vacante no existe o fue desactivada: muestra un estado amigable.
