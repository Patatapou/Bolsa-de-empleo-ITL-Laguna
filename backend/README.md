# Backend

API Express en ESM para Bolsa de empleo ITL / Laguna.

## Requisitos

- Node.js 26 LTS.
- MongoDB local en `127.0.0.1:27017`.

## Configuración local

1. Copia `.env.example` como `.env`.
2. Conserva los marcadores sólo como valores locales; no subas `.env`.
3. Usa la base `bolsa_empleo_itl`.

## Comandos

```bash
npm ci
npm run lint
npm test
npm run dev
```

La API queda disponible en `http://localhost:3000`.

## Endpoint inicial

```text
GET /api/health
```

Devuelve el estado de la API y de la conexión a MongoDB.
