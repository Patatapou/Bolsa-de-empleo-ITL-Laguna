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
5. Los endpoints de **vacantes** y **catálogos** se documentarán al cerrar la Fase 4.
