/** @import { Core } from '@strapi/strapi' */

const path = require('path');
const { isDatabaseClientKind } = require('@strapi/database');

module.exports = ({ env }) => {
  const client = env('DATABASE_CLIENT', 'mysql');

  if (!isDatabaseClientKind(client)) {
    throw new Error(
      `Unsupported DATABASE_CLIENT: ${client}. Use "postgres", "mysql", or "sqlite".`
    );
  }

  // An empty DATABASE_FILENAME would resolve to the app root, so it falls back to the default file
  const sqliteFilename = env('DATABASE_FILENAME', '');
  const mysqlUrl = env('DATABASE_URL', env('MYSQL_URL', ''));
  const mysqlUrlConnection = mysqlUrl
    ? (() => {
        const url = new URL(mysqlUrl);
        const database = decodeURIComponent(url.pathname.slice(1));
        console.log('DB target:', url.hostname, url.port || 3306);

        if (url.protocol !== 'mysql:' || !url.hostname || !database) {
          throw new Error('MySQL connection URL must include a mysql:// host and database.');
        }

        return {
          host: url.hostname,
          port: Number(url.port || 3306),
          user: decodeURIComponent(url.username),
          password: decodeURIComponent(url.password),
          database,
        };
      })()
    : null;

  /** @type {Record<Core.Config.Database.ClientKind, Core.Config.Database['connection']>} */
  const connections = {
    mysql: {
      client: 'mysql',
      connection: {
        ...(mysqlUrlConnection || {
          host: env('MYSQLHOST', env('DATABASE_HOST', 'localhost')),
          port: env.int('MYSQLPORT', env.int('DATABASE_PORT', 3306)),
          database: env('MYSQLDATABASE', env('DATABASE_NAME', 'strapi')),
          user: env('MYSQLUSER', env('DATABASE_USERNAME', 'strapi')),
          password: env('MYSQLPASSWORD', env('DATABASE_PASSWORD', 'strapi')),
        }),
        ssl: env.bool('DATABASE_SSL', false) && {
          key: env('DATABASE_SSL_KEY', undefined),
          cert: env('DATABASE_SSL_CERT', undefined),
          ca: env('DATABASE_SSL_CA', undefined),
          capath: env('DATABASE_SSL_CAPATH', undefined),
          cipher: env('DATABASE_SSL_CIPHER', undefined),
          rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', true),
        },
      },
      pool: { min: env.int('DATABASE_POOL_MIN', 2), max: env.int('DATABASE_POOL_MAX', 10) },
    },
    postgres: {
      client: 'postgres',
      connection: {
        connectionString: env('DATABASE_URL'),
        host: env('DATABASE_HOST', 'localhost'),
        port: env.int('DATABASE_PORT', 5432),
        database: env('DATABASE_NAME', 'strapi'),
        user: env('DATABASE_USERNAME', 'strapi'),
        password: env('DATABASE_PASSWORD', 'strapi'),
        ssl: env.bool('DATABASE_SSL', false) && {
          key: env('DATABASE_SSL_KEY', undefined),
          cert: env('DATABASE_SSL_CERT', undefined),
          ca: env('DATABASE_SSL_CA', undefined),
          capath: env('DATABASE_SSL_CAPATH', undefined),
          cipher: env('DATABASE_SSL_CIPHER', undefined),
          rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', true),
        },
        schema: env('DATABASE_SCHEMA', 'public'),
      },
      pool: { min: env.int('DATABASE_POOL_MIN', 2), max: env.int('DATABASE_POOL_MAX', 10) },
    },
    sqlite: {
      client: 'sqlite',
      connection: {
        filename: path.join(
          __dirname,
          '..',
          sqliteFilename === '' ? '.tmp/data.db' : sqliteFilename
        ),
      },
      useNullAsDefault: true,
    },
  };

  return {
    connection: {
      ...connections[client],
      acquireConnectionTimeout: env.int('DATABASE_CONNECTION_TIMEOUT', 60000),
    },
  };
};
