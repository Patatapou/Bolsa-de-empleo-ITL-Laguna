# Despliegue en OCI

Guía para la instancia Rocky Linux 9.9 de Bolsa de empleo ITL / Laguna.

## Decisiones confirmadas

- Sistema: Rocky Linux 9.9, `x86_64`, 2 CPU, 764 MiB de RAM y 4 GiB de swap.
- Red pública: sólo TCP 22 y 80. No abrir 27017 ni 10000.
- Transferencia: SFTP con llave SSH desde el equipo local hacia OCI.
- Compilación: el frontend se compila localmente; se transfiere `frontend/dist`.
- Dominio: pendiente. Mientras tanto se usa la IP pública.
- Ruta objetivo: `/var/www/bolsa-empleo-itl`.
- API interna: `127.0.0.1:3000`.

> **Importante:** no pegues llaves privadas, contraseñas ni valores reales de `.env`
> en el repositorio o en el chat. Las acciones de servidor son manuales y las ejecuta
> Jose Miguel.

## 1. Inspección inicial

Conéctate por SSH como usuario con `sudo` y guarda sólo los resultados no sensibles:

```bash
cat /etc/os-release
uname -m
free -h
nproc
df -h
getenforce
sudo firewall-cmd --state
```

Confirma que el usuario de la aplicación no sea `root`:

```bash
whoami
```

Con esta instancia la memoria es limitada. Evita ejecutar compilaciones frontend,
editores pesados o procesos adicionales en el servidor.

## 2. Red de OCI y firewall

En la VCN de Oracle Cloud, permite únicamente:

- TCP 22 desde la IP o rango administrativo necesario.
- TCP 80 desde Internet para la aplicación.

No abras 27017 ni 10000.

En Rocky Linux:

```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
```

## 3. MongoDB local en el servidor

MongoDB Community tiene repositorio oficial para Rocky/RHEL 9 x86_64. Verifica la
versión vigente en la documentación oficial antes de instalar. Para la línea 8.0:

```bash
sudo tee /etc/yum.repos.d/mongodb-org-8.0.repo > /dev/null <<'EOF'
[mongodb-org-8.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/9/mongodb-org/8.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://pgp.mongodb.com/server-8.0.asc
EOF

sudo dnf install -y mongodb-org
sudo systemctl enable --now mongod
sudo systemctl status mongod --no-pager
mongosh --eval "db.runCommand({ ping: 1 })"
```

Comprueba que MongoDB escuche sólo localmente:

```bash
ss -lntp | grep 27017
grep -n "bindIp" /etc/mongod.conf
```

Debe conservarse `bindIp: 127.0.0.1`. No cambies el puerto ni las rutas por defecto
sin revisar las implicaciones de SELinux.

## 4. Node.js, Nginx y PM2

Instala Node.js 26 LTS usando el método oficial vigente para Rocky Linux y verifica:

```bash
node --version
npm --version
```

Instala Nginx y PM2:

```bash
sudo dnf install -y nginx
sudo systemctl enable --now nginx
sudo npm install --global pm2
pm2 --version
```

No desactives SELinux. Para permitir que Nginx haga proxy hacia Node:

```bash
getenforce
sudo setsebool -P httpd_can_network_connect 1
getsebool httpd_can_network_connect
```

El último comando debe mostrar `on`.

## 5. Directorio y permisos

Usa un usuario normal para la aplicación. Crea la ruta objetivo y permite que Nginx
lea el frontend:

```bash
sudo mkdir -p /var/www/bolsa-empleo-itl/frontend/dist
sudo chown -R <USUARIO_APP>:nginx /var/www/bolsa-empleo-itl
sudo chmod -R u=rwX,g=rX,o= /var/www/bolsa-empleo-itl
sudo semanage fcontext -a -t httpd_sys_content_t "/var/www/bolsa-empleo-itl/frontend/dist(/.*)?"
sudo restorecon -Rv /var/www/bolsa-empleo-itl/frontend/dist
```

Si `semanage` no existe, instala el paquete de utilidades SELinux indicado por
la distribución antes de repetir el comando. No uses `chmod 777` ni desactives SELinux.

## 6. Primera transferencia por SFTP

En el equipo local:

1. Instala y configura una extensión SFTP de VS Code.
2. Usa `deploy/sftp.json.example` como referencia.
3. Sustituye sólo localmente la IP, usuario y ruta de la llave.
4. Mantén `"passphrase": true` para que la extensión solicite la contraseña de
   la llave; no la escribas en `sftp.json`.
5. Excluye `.env`, `.git`, `node_modules`, `coverage` y archivos temporales.
6. Compila el frontend localmente:

```bash
cd frontend
npm ci
npm run build
```

7. Sube el backend sin `node_modules`, el frontend incluyendo `dist` y los archivos
   de despliegue.

El archivo `.env` de producción se crea directamente en OCI:

```bash
cd /var/www/bolsa-empleo-itl/backend
chmod 600 .env
```

Valores esperados, sin copiar secretos reales:

```dotenv
NODE_ENV=production
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/bolsa_empleo_itl
JWT_SECRET=<SECRETO_LOCAL_DE_AL_MENOS_32_CARACTERES>
JWT_EXPIRES_IN=1d
FRONTEND_ORIGIN=http://<IP_PUBLICA>
TRUST_PROXY=true
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

## 7. Instalar dependencias y arrancar PM2

En OCI:

```bash
cd /var/www/bolsa-empleo-itl/backend
npm ci --omit=dev
pm2 start /var/www/bolsa-empleo-itl/deploy/ecosystem.config.cjs
pm2 status
pm2 logs bolsa-empleo-api --lines 50
```

Configura el arranque automático. Ejecuta `pm2 startup` y copia exactamente el
comando `sudo` que PM2 imprima; después:

```bash
pm2 save
```

## 8. Configurar Nginx

Instala la plantilla:

```bash
sudo cp /var/www/bolsa-empleo-itl/deploy/nginx.conf.template \
  /etc/nginx/conf.d/bolsa-empleo-itl.conf
sudo nginx -t
sudo systemctl reload nginx
```

Cuando exista el subdominio, sustituye `server_name _;` por el dominio real y
recarga Nginx. No configures HTTPS hasta la fase correspondiente.

## 9. Verificación

Desde el servidor:

```bash
curl http://127.0.0.1:3000/api/health
sudo nginx -t
sudo systemctl is-active mongod
sudo systemctl is-active nginx
pm2 status
```

Desde otro equipo:

```text
http://<IP_PUBLICA>/api/health
```

La respuesta debe mostrar `status: "ok"` y `database: "connected"`.

## 10. Redeploy posterior

1. Ejecuta localmente `npm ci`, lint, tests y `npm run build`.
2. Revisa que no se transfieran `.env`, `node_modules` ni secretos.
3. Sincroniza por SFTP.
4. En OCI ejecuta:

```bash
cd /var/www/bolsa-empleo-itl/backend
npm ci --omit=dev
pm2 restart bolsa-empleo-api --update-env
pm2 status
curl http://127.0.0.1:3000/api/health
```

5. Verifica desde la IP pública.
6. Si una versión falla, conserva el respaldo anterior y vuelve a transferirlo
   mediante SFTP; no borres la base de datos.

## Fuentes consultadas

- MongoDB: instalación en Red Hat/Rocky y política SELinux.
- PM2: instalación, `pm2 startup` y `pm2 save`.
- Rocky/Red Hat: Nginx como reverse proxy y `httpd_can_network_connect`.
