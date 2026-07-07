module.exports = {
  apps: [
    {
      name: 'opcwise-web',
      script: './server-static.js',
      cwd: __dirname,
      watch: false,
    },
    {
      name: 'opcwise-api',
      script: './api/server.js',
      cwd: __dirname,
      watch: ['./api'],
      env: {
        NODE_ENV: 'production',
        CORS_ORIGINS: 'http://8.152.223.119',
      },
    },
  ],
};
