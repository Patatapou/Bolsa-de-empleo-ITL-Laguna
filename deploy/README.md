# Despliegue

Plantillas sin secretos para la instancia OCI:

- `ecosystem.config.cjs`: proceso API administrado por PM2.
- `nginx.conf.template`: frontend estático, fallback SPA y proxy `/api`.
- `sftp.json.example`: referencia para sincronización manual local → OCI.

El procedimiento completo está en [`docs/DESPLIEGUE.md`](../docs/DESPLIEGUE.md).
No se deben guardar secretos ni valores de producción reales en esta carpeta.
