module.exports = {
  apps: [
    {
      name: 'bolsa-empleo-api',
      cwd: '/var/www/bolsa-empleo-itl/backend',
      script: 'src/server.js',
      interpreter: 'node',
      env: {
        NODE_ENV: 'production',
      },
      autorestart: true,
      max_memory_restart: '180M',
      time: true,
    },
  ],
};
