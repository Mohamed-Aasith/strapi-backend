# Strapi backend

This folder is the independent Strapi 5 JavaScript backend. It connects to
MySQL/MariaDB provided by XAMPP and exposes the Blog REST API.

## Database setup

1. Start MySQL in the XAMPP Control Panel.
2. In phpMyAdmin, create `strapi_backend_db` with the `utf8mb4` character set.
3. Check `backend/.env` and set `DATABASE_HOST`, `DATABASE_PORT`,
   `DATABASE_NAME`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD` to match XAMPP.

The generated local `.env` is ignored by Git. The default local values use
`127.0.0.1:3306`, database `strapi_backend_db`, and the usual XAMPP `root`
account with no password. Never commit or share `.env`.

## Run the backend

```powershell
npm install
npm run develop
```

Open [http://localhost:1337/admin](http://localhost:1337/admin) to create the
Strapi administrator account. It is independent of the MySQL login.

The Blog content type is defined in `src/api/blog/`. Its Content Manager
fields are `Student_Name` and `Course`. To serve published blogs to the
frontend, enable **Blog → find** for the **Public** role in **Settings →
Users & Permissions plugin → Roles → Public**.

The REST endpoint is `GET http://localhost:1337/api/blogs`. CORS allows the
Vite origin `http://localhost:5173`; change `FRONTEND_URL` in `.env` if needed.

## Railway deployment

The backend must connect to a reachable MySQL service; `localhost` inside the
Railway app container is not the database. In the backend service's Railway
variables, either set `DATABASE_URL` to the MySQL connection URI or reference
the MySQL service's `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, and
`MYSQLPASSWORD` variables. The database config also accepts the existing
`DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`, and
`DATABASE_PASSWORD` names. A configured `DATABASE_URL` (or `MYSQL_URL`) takes
precedence over the separate host variables.
