# Portfolio + CMS (React + PHP + MySQL)

**Status:** complete: public site + full admin CMS (projects, categories, technologies, skills, experience, services, messages, settings/about, uploads).

## Requirements
PHP 8.2+ (extensions: pdo_mysql, fileinfo, mbstring), MySQL 8 / MariaDB 10.6+, Node 18+ (only on your computer, to build the frontend).

## Run locally (3 steps)
1. `php backend/database/install.php`  (asks for MySQL details + your admin email/password; creates DB, tables, starter data, .env)
2. Windows: double-click `start.bat`   |   Mac/Linux: `./start.sh`
3. Open http://localhost:5173  ·  admin: http://localhost:5173/admin/login

## Hosting

### Option A: shared hosting / cPanel (easiest)
1. In cPanel > MySQL Databases: create a database + user, grant all privileges. In phpMyAdmin import `schema.sql` and `seed.sql`.
   (schema.sql contains CREATE DATABASE/USE lines; delete those two lines if your host won't allow them and select your database first.)
2. Set PHP to 8.2+ (cPanel > Select PHP Version) and enable pdo_mysql, fileinfo, mbstring.
3. On your computer: `cd frontend && npm install && npm run build`. This creates `frontend/dist`.
4. Upload into `public_html`:
   - everything inside `frontend/dist/`  (index.html, assets/, robots.txt)
   - everything inside `backend/` (api, config, controllers, helpers, middleware, routes, database, uploads)
   - `deploy/htaccess-shared-hosting.txt` renamed to `.htaccess`
5. Create `public_html/.env` from `.env.example`:
   ```
   APP_ENV=production
   APP_SECRET=<long random string>
   DB_HOST=localhost
   DB_NAME=<cpanel_dbname>
   DB_USER=<cpanel_dbuser>
   DB_PASS=<password>
   FRONTEND_URL=https://ahmadkhan.tech
   ```
6. Make `uploads/images` and `uploads/documents` writable (permissions 755, or 775 if uploads fail).
7. Enable HTTPS (cPanel > SSL/TLS or AutoSSL). Production cookies are `Secure`, so login only works over HTTPS.
8. Create the admin account: use cPanel Terminal if available: `php database/install.php` (or `create_admin.php`).
   No terminal? Generate a hash on your PC: `php -r "echo password_hash('YourLongPassword', PASSWORD_DEFAULT);"`
   then in phpMyAdmin run: `INSERT INTO admins (name,email,password_hash) VALUES ('Muhammad Ahmad','you@email.com','<hash>');`
9. Visit https://ahmadkhan.tech/admin/login. After setup, delete `database/create_admin.php`, `database/*.sql` and `router.php` from the server.

### Option B: VPS (Ubuntu + Nginx)
Install `nginx php8.2-fpm php8.2-mysql php8.2-mbstring mysql-server`. Put the backend in `/var/www/portfolio/backend`, the built `dist` contents in `/var/www/portfolio/public`, use `deploy/nginx-vps.conf`, set `.env`, `chmod -R 775 backend/uploads` (owner www-data), then run certbot for HTTPS. Set `upload_max_filesize=10M` and `post_max_size=12M` in php.ini.

### Important notes
- Keep frontend and API on the same domain (as above). If the API is on another domain, set `VITE_API_URL` before building, `FRONTEND_URL` in `.env`, and `COOKIE_SAMESITE=None` (HTTPS required).
- Contact-form emails use PHP `mail()`; messages are always saved in the admin inbox even if mail isn't configured on your host.
- Back up the database and `uploads/` regularly.
