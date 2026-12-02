// Option sans Docker : pm2 start ecosystem.config.js
module.exports = { apps: [{ name: 'almountada', script: 'server.js', env: { NODE_ENV: 'production', PORT: 3000 }, node_args: '--env-file=.env' }] };
