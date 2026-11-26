# Haribon — Non-Profit Organization Website with Laravel CMS

A student project website inspired by the **Haribon Foundation**, the Philippine conservation organization named after the Philippine Eagle (*Haring Ibon*).

The original React website (Home, About, Donate with Stripe test payments) is unchanged in look and behaviour. What's new is a **database-driven Content Management System**:

```
Administrator edits content in /admin
  → React sends an API request
  → Laravel validates it (routes/api.php, Form Requests)
  → MySQL stores it (Eloquent)
  → the public React site shows the updated content
```

No CMS content is hardcoded in React, stored in localStorage or kept in JSON files. Every editable text, link and image comes from MySQL through Laravel.

---

## Contents

1. [Technology stack](#1-technology-stack)
2. [Project structure](#2-project-structure)
3. [Prerequisites](#3-prerequisites)
4. [Installation (Windows CMD)](#4-installation-windows-cmd)
5. [Running the project](#5-running-the-project)
6. [CMS features](#6-cms-features)
7. [What is CMS-managed (40% requirement)](#7-what-is-cms-managed-40-requirement)
8. [API overview](#8-api-overview)
9. [Security](#9-security)
10. [Testing](#10-testing)
11. [Demonstration checklist](#11-demonstration-checklist)
12. [Uploading to GitHub](#12-uploading-to-github)
13. [Deployment considerations](#13-deployment-considerations)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. Technology stack

| Part | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, react-icons (existing) |
| CMS API | Laravel 12 (PHP 8.2+), `routes/api.php`, Eloquent ORM, Form Requests, API Resources |
| Database | MySQL (MariaDB also works) with Laravel migrations and seeders |
| Admin login | Laravel Sanctum, cookie-based SPA authentication with CSRF protection |
| Payments | Existing Node.js / Express server (`server/index.js`) with Stripe in **test mode**, unchanged |

The CMS (Laravel) and payments (Express) are deliberately kept separate. CMS editors can never change Stripe keys, payment settings or donation amounts.

## 2. Project structure

```text
Haribon/
├── src/                          React website (existing, now reads content from the API)
│   ├── pages/                    Home, About, Donate (+ new Announcements, CmsPage)
│   ├── components/               Navbar, Footer, Icon, CheckoutForm (+ components/cms helpers)
│   ├── admin/                    NEW: CMS dashboard at /admin (login, pages, programs, …)
│   ├── lib/api.ts                NEW: central API client (base URL, CSRF, errors)
│   ├── hooks/                    NEW: useApi, usePage
│   ├── context/                  NEW: website settings for Navbar/Footer
│   └── types/cms.ts              NEW: TypeScript interfaces for API responses
├── server/index.js               Existing Express + Stripe payment server (unchanged)
├── backend/                      NEW: Laravel CMS API
│   ├── app/Http/Controllers/Api/         public controllers + Admin/ controllers
│   ├── app/Http/Requests/                validation (Form Requests)
│   ├── app/Http/Resources/               JSON output format
│   ├── app/Http/Middleware/EnsureUserIsAdmin.php
│   ├── app/Models/                       Page, PageSection, Program, Announcement, Media, SiteSetting, User
│   ├── app/Console/Commands/CreateAdminUser.php   php artisan cms:create-admin
│   ├── config/cms.php                    allowed icons, upload limits, core pages
│   ├── database/migrations/              all tables
│   ├── database/seeders/                 the website's existing content
│   ├── routes/api.php                    all API routes
│   └── tests/Feature/CmsApiTest.php      automated API tests
├── vite.config.ts                Dev proxy: /api → Laravel, payment route → Express
├── .env.example                  Frontend + Stripe variables
└── backend/.env.example          Laravel + MySQL variables
```

### Database tables

| Table | Purpose |
|---|---|
| `users` | Accounts. Only users with `is_admin = 1` can use the CMS. Passwords are bcrypt-hashed. |
| `pages` | Home, About, Donate (+ any new pages): title, slug, status |
| `page_sections` | Content blocks of a page: key, eyebrow, heading, body, icon, image, buttons, order, status (FK → pages, FK → media) |
| `programs` | The "Our four pillars" cards and the programs listed under each (FK → media) |
| `announcements` | News/updates with publish status and publication date (FK → media) |
| `site_settings` | Organization name, footer text, contact details, social links |
| `media` | Uploaded images (file path, original name, type, size, alt text) |
| `sessions`, `cache`, `jobs`, `personal_access_tokens` | Laravel/Sanctum internals |

## 3. Prerequisites

Install these on Windows (versions tested in brackets):

- **Node.js 20+** and npm (tested with Node 22): https://nodejs.org
- **PHP 8.2+** with the `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `curl`, `zip` extensions (tested with PHP 8.3). The easiest option is **XAMPP** or **Laragon**, which include PHP and MySQL.
- **Composer**: https://getcomposer.org/download/
- **MySQL 8** or **MariaDB 10.6+** (tested with MariaDB 10.11)
- **Git**: https://git-scm.com
- Visual Studio Code

Check them in Command Prompt:

```cmd
node -v
npm -v
php -v
composer -V
mysql --version
git --version
```

> **XAMPP users:** if `php` or `mysql` is "not recognized", add `C:\xampp\php` and `C:\xampp\mysql\bin` to your Windows PATH, then open a new CMD window. In `C:\xampp\php\php.ini`, make sure these lines have no `;` in front: `extension=pdo_mysql`, `extension=fileinfo`, `extension=zip`, `extension=openssl`, `extension=mbstring`, `extension=curl`.

## 4. Installation (Windows CMD)

The commands are labeled **[root]** (the `Haribon` folder) or **[backend]** (the `Haribon\backend` folder).

### 4.1 Get the code

```cmd
git clone https://github.com/aishk-afk/Haribon.git
cd Haribon
```

### 4.2 Install the React dependencies — [root]

```cmd
npm install
```

### 4.3 Install the Laravel dependencies — [backend]

```cmd
cd backend
composer install
```

### 4.4 Create the MySQL database

Start MySQL (XAMPP Control Panel → MySQL → Start), then:

```cmd
mysql -u root -p -e "CREATE DATABASE haribon_cms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

(Press Enter at the password prompt if your root user has no password, as in a default XAMPP install.) You can also create the database `haribon_cms` in phpMyAdmin with collation `utf8mb4_unicode_ci`.

### 4.5 Configure Laravel's `.env` — [backend]

```cmd
copy .env.example .env
php artisan key:generate
```

Open `backend\.env` in VS Code and set your MySQL login:

```ini
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=haribon_cms
DB_USERNAME=root
DB_PASSWORD=
```

### 4.6 Create the tables and load the website content — [backend]

```cmd
php artisan migrate --seed
php artisan storage:link
```

- `migrate` creates every table.
- `--seed` loads the website content into MySQL: hero, cards, stats, pillars, the About page and its reasons, the Our Story page, the Donate text, the footer details, a starter announcement and two starter images (Philippine Eagle, tree planting). Seeders never overwrite content you have edited, so running them again is safe.
- `storage:link` makes uploaded images reachable at `/storage/...`.

### 4.7 Create the first administrator — [backend]

```cmd
php artisan cms:create-admin
```

You will be asked for a name, email and password (min. 8 characters; the password is hidden while you type). No administrator or password is stored in the repository. Run the command again with the same email to reset a forgotten password.

### 4.8 Configure the frontend's `.env` — [root]

```cmd
cd ..
copy .env.example .env
```

Open `.env` and add your **Stripe test keys** (from https://dashboard.stripe.com/test/apikeys) if you want the donation form to work:

```ini
VITE_API_BASE_URL=/api
LARAVEL_URL=http://127.0.0.1:8000
PAYMENT_SERVER_URL=http://localhost:4242
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

`VITE_API_BASE_URL=/api` is recommended. The Vite dev server forwards `/api`, `/sanctum` and `/storage` to Laravel, so the website and the API share one address and the admin login cookie works without extra setup.

## 5. Running the project

Open **three** Command Prompt windows (or three VS Code terminals):

| Window | Folder | Command | Address |
|---|---|---|---|
| 1. Laravel API | `backend` | `php artisan serve` | http://127.0.0.1:8000 |
| 2. React website | root | `npm run dev` | http://localhost:5173 |
| 3. Stripe payment server (only needed for donations) | root | `npm run server` | http://localhost:4242 |

Shortcut: from the root folder, `npm run api` runs `php artisan serve` inside `backend`.

Then open:

- Public website: **http://localhost:5173**
- CMS dashboard: **http://localhost:5173/admin**

MySQL must be running too.

### Production build of the React app — [root]

```cmd
npm run build
npm run preview
```

`npm run build` type-checks with TypeScript and writes the site to `dist\`.

## 6. CMS features

| Screen | What administrators can do |
|---|---|
| **Login** (`/admin/login`) | Email + password, validation messages, rate-limited (5 tries per minute) |
| **Dashboard** | Counts of pages, sections, programs, announcements, images; quick links |
| **Pages** | List pages, publish/unpublish, create new pages (shown at `/pages/<slug>`), delete non-core pages |
| **Page editor** | Edit every section: eyebrow, heading, text, icon, image, button text/links, order, draft/published; add and delete sections. A built-in "Section guide" explains which keys each page uses. |
| **Programs** | Create, edit, delete, publish/unpublish the "Our four pillars" cards and the programs listed under each |
| **Announcements** | Create, edit, delete, publish/unpublish, optional image and publication date. Published ones appear on the public **Updates** page (`/announcements`). |
| **Media** | Upload JPG/PNG/WebP/GIF images up to 4 MB with preview, edit alt text, see where images are used, delete |
| **Website settings** | Organization name, footer description and notes, address, email, Facebook/Instagram/LinkedIn and "Get involved" links |

Every delete asks for confirmation. Every screen shows loading, success and error messages.

## 7. What is CMS-managed (40% requirement)

| Public section | Source |
|---|---|
| Navbar organization name | `site_settings.org_name` |
| Home: hero (eyebrow, title, text, image, 2 buttons) | `page_sections` (home / `hero`) |
| Home: "Ways to take part" title + 4 action cards | `page_sections` (`actions-intro`, `action-*`) |
| Home: 3 statistics | `page_sections` (`stat-*`) |
| Home: "Our four pillars" title, intro | `page_sections` (`pillars-intro`) |
| Home: 4 pillar cards + program tags | `programs` |
| Home: "Latest announcements" block | `page_sections` (`announcements-intro`) + `announcements` |
| Home: closing call-to-action | `page_sections` (`cta`) |
| About page: intro, "What the name means", "The pioneer…", "Why I chose Haribon" + 4 reason cards | `page_sections` (about / `intro`, info cards, `reasons-intro`, `reason-*`) |
| Our Story page (in the menu) | `pages` + `page_sections` (our-story / `journey`, with the tree-planting photo) |
| Donate page: intro, 3 bullet points, form heading and note | `page_sections` (donate / `intro`, `point-*`, `form`) |
| Updates page (new) | `announcements` |
| Extra pages created in the CMS (added to the menu automatically) | `pages` + `page_sections` |
| Footer: description, socials, contact, links, notes | `site_settings` |

All of the website's informational content is CMS-managed. What stays in code: the navigation labels, the "← Back to home" link, the payment form controls, donation amounts and the post-payment thank-you message. Those control payments and navigation rather than presenting content.

## 8. API overview

Base URL: `http://127.0.0.1:8000/api` (or `/api` through the Vite proxy). All responses are JSON.

### Public (published content only)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/pages` | Published pages |
| GET | `/pages/{slug}` | One page with its published sections (`home`, `about`, `donate`, …) |
| GET | `/programs` | Published pillars/programs |
| GET | `/announcements?page=1` | Published announcements (10 per page) |
| GET | `/announcements/{id}` | One published announcement |
| GET | `/settings` | Website settings as `{ key: value }` |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET | `/sanctum/csrf-cookie` | Sets the XSRF-TOKEN cookie (called automatically by `src/lib/api.ts`) |
| POST | `/login` | `{ email, password }`. Starts a session for administrators. |
| POST | `/logout` | Ends the session |
| GET | `/user` | The signed-in user |

### Administrator (signed-in admin required; otherwise 401/403)

| Method | Endpoint |
|---|---|
| GET | `/admin/stats` |
| GET, POST | `/admin/pages` |
| GET, PUT, DELETE | `/admin/pages/{id}` |
| POST | `/admin/pages/{id}/sections` |
| PUT, DELETE | `/admin/sections/{id}` |
| GET, POST | `/admin/programs` |
| GET, PUT, DELETE | `/admin/programs/{id}` |
| GET, POST | `/admin/announcements` |
| GET, PUT, DELETE | `/admin/announcements/{id}` |
| GET, POST | `/admin/media` (POST = multipart upload, field `file`) |
| PUT, DELETE | `/admin/media/{id}` |
| GET, PUT | `/admin/settings` (PUT body: `{ "settings": { "contact_email": "…" } }`) |

Status codes: `200` OK, `201` created, `401` not signed in, `403` not an administrator, `404` not found or unpublished, `422` validation errors (`{ message, errors: { field: [..] } }`), `429` too many login attempts.

Run `php artisan route:list --path=api` in `backend` to see all routes.

## 9. Security

- **Server-side authorization:** every `/api/admin/*` route uses `auth:sanctum` + the `admin` middleware (`EnsureUserIsAdmin`), and the Form Requests check `is_admin` again. The React route guard is only for convenience.
- **Sanctum SPA cookies:** the session lives in an HttpOnly cookie. No token is stored in localStorage. CSRF protection is on for all write requests. The session is regenerated at login and invalidated at logout.
- **Passwords** are hashed with bcrypt (Laravel `hashed` cast). The first admin is created with `php artisan cms:create-admin`, so no credentials are in Git.
- **Login throttling:** 5 attempts per minute.
- **Validation** on every input (Form Requests): lengths, allowed statuses, allowed icons, existing media IDs, unique slugs/keys.
- **Safe links:** button/social links must be `/path`, `#anchor`, `https://…` or `mailto:`. `javascript:` and similar URLs are rejected (`app/Rules/SafeLink.php`).
- **No unsafe HTML:** HTML tags are stripped on save and React renders all content as text. `dangerouslySetInnerHTML` is never used.
- **SQL injection:** only Eloquent / query builder with bound parameters.
- **Uploads:** must be real images (JPG, PNG, WebP, GIF; SVG is refused because it can contain scripts), max 4 MB, stored with a random file name generated by Laravel, so original names cannot cause path traversal.
- **CORS** allows only `FRONTEND_URL` with credentials. 404s never reveal model or table names.
- **Stripe:** the secret key stays in the root `.env`, read only by `server/index.js`. CMS tables never store payment data, and unknown setting keys (e.g. `stripe_secret_key`) are ignored.
- `.env` files, `vendor/`, `node_modules/`, uploaded files and logs are git-ignored.

For production also set `APP_ENV=production` and `APP_DEBUG=false` in `backend\.env`.

## 10. Testing

### Backend — [backend]

```cmd
php artisan test
```

14 feature tests (69 assertions) in `tests/Feature/CmsApiTest.php` cover: seeded public content, guests rejected (401), non-admins rejected (403), login errors, editing the homepage heading, draft content hidden, announcement CRUD + publishing, validation errors, unsafe links, HTML stripping, core-page protection, image upload/assignment/deletion, non-image and oversized uploads rejected, settings safety, seeders not overwriting edits. Tests use an in-memory SQLite database, so they never touch your MySQL data.

### Frontend — [root]

```cmd
npx tsc -b
npm run lint
npm run build
```

### Quick API checks (with `php artisan serve` running)

```cmd
curl http://127.0.0.1:8000/api/pages/home
curl http://127.0.0.1:8000/api/settings
curl -i -H "Accept: application/json" http://127.0.0.1:8000/api/admin/stats
```

The last command must return `HTTP/1.1 401 Unauthorized`.

### Checking the data in MySQL

```cmd
mysql -u root -p haribon_cms -e "SELECT id, section_key, heading, status FROM page_sections;"
mysql -u root -p haribon_cms -e "SELECT id, title, status, published_at FROM announcements;"
```

## 11. Demonstration checklist

Start MySQL, `php artisan serve` (backend), `npm run dev` (root), and `npm run server` (root, for donations).

**Demo 1 — Edit homepage content**
1. Open http://localhost:5173 and point out the hero heading.
2. Open http://localhost:5173/admin and sign in.
3. **Pages → Home → `hero`**, change **Heading**, click **Save section** (green "Saved" message).
4. Refresh the homepage. The new heading appears.
5. Show it in MySQL: `mysql -u root -p haribon_cms -e "SELECT heading FROM page_sections WHERE section_key='hero';"`

**Demo 2 — Create an announcement**
1. **Announcements → + New announcement**, enter a title and content, status **Published**, **Save**.
2. Open **Updates** on the public site. The announcement is listed.
3. Edit the title in the CMS, save, refresh **Updates**. The new title appears.
4. (Optional) **Unpublish**. It disappears from the public site.

**Demo 3 — Manage images**
1. **Media** → choose a JPG/PNG → preview → **Upload image**.
2. **Pages → Home → `hero` → Choose image**, pick the upload, **Save section**.
3. Refresh the homepage. The hero uses the new image. (Click **Remove image** to go back to the default eagle photo.)
4. Try uploading a `.txt` or a file over 4 MB. It is rejected.

**Demo 4 — Database persistence**
1. Make any change in the CMS.
2. Stop both servers (Ctrl + C), start them again.
3. Reload the website. The change is still there, loaded from Laravel (DevTools → Network → `pages/home`).

**Demo 5 — Security**
1. Click **Sign out**.
2. Visit http://127.0.0.1:8000/api/admin/stats in the browser (or run the `curl -i` command above). It returns **401 Unauthenticated**.
3. Visit http://localhost:5173/admin/pages. You are sent to the login page.
4. Sign in again. The dashboard loads (`/api/admin/stats` → 200).
5. (Optional) In a section's button link, type `javascript:alert(1)` and save. Laravel rejects it.

**Demo 6 — Existing functionality**
1. Click through Home, Updates, About Me, Donate. Resize the window to phone width and use the ☰ menu.
2. On **Donate**, choose an amount → **Continue to payment** → card `4242 4242 4242 4242`, any future date, any CVC → **Donate**. A "Thank you!" message appears (Stripe test mode, no real money).

## 12. Uploading to GitHub

From the root folder:

```cmd
git status
git add .
git commit -m "Add Laravel CMS backend, admin dashboard and API-driven content"
git push origin main
```

If the folder is not yet a Git repository (for example, you started from a ZIP):

```cmd
git init
git remote add origin https://github.com/aishk-afk/Haribon.git
git fetch origin
git checkout -b main
git reset --soft origin/main
git add .
git commit -m "Add Laravel CMS backend, admin dashboard and API-driven content"
git push -u origin main
```

(`git reset --soft origin/main` keeps the existing history and puts your files on top of it.)

Before pushing, run `git status` and make sure **no** `.env`, `backend\.env`, `node_modules`, `backend\vendor` or uploaded images are listed. They are excluded by `.gitignore`. `composer.lock` and `package-lock.json` **are** committed.

> GitHub only stores the code. It does not run Laravel or MySQL. See the next section for hosting.

## 13. Deployment considerations

- **Laravel + MySQL** need a PHP host (shared hosting with PHP 8.2+, a VPS, Laravel Forge, Railway, etc.). Point the web server at `backend/public`, set `APP_ENV=production`, `APP_DEBUG=false`, a real `APP_URL`, run `php artisan migrate --force`, `php artisan db:seed --force`, `php artisan storage:link`, `php artisan config:cache`.
- **React:** `npm run build` and host `dist/` (e.g. on the same domain). In production there is no Vite proxy, so either:
  - serve the site and API on the **same domain** (e.g. site at `https://example.org`, API at `https://example.org/api`), keeping `VITE_API_BASE_URL=/api`; or
  - use an API subdomain (`https://api.example.org/api`) on the same parent domain: set `VITE_API_BASE_URL` to it, and in `backend/.env` set `FRONTEND_URL=https://example.org`, `SANCTUM_STATEFUL_DOMAINS=example.org` and `SESSION_DOMAIN=.example.org`.
- Configure your web server so unknown paths (`/about`, `/admin/...`) return `index.html` (single-page app).
- **Payments:** the Express server must also be hosted and reachable at `/api/create-payment-intent`; use Stripe **live** keys only after real testing.
- Use HTTPS in production (`SESSION_SECURE_COOKIE=true`).

## 14. Troubleshooting

| Problem | Fix |
|---|---|
| Website shows "Cannot reach the CMS server" | Start Laravel: `cd backend` then `php artisan serve`. Check `LARAVEL_URL` in the root `.env`, then restart `npm run dev`. |
| `SQLSTATE[HY000] [2002]` / `Connection refused` | MySQL isn't running, or `DB_HOST`/`DB_PORT` are wrong. |
| `SQLSTATE[HY000] [1049] Unknown database` | Create the database (step 4.4). |
| `could not find driver` | Enable `extension=pdo_mysql` in `php.ini`, then reopen CMD. |
| `No application encryption key` | `php artisan key:generate` in `backend`. |
| Login says "CSRF token mismatch" or keeps returning to the login page | Open the site as **http://localhost:5173** (the address Vite prints), keep `VITE_API_BASE_URL=/api`, restart `npm run dev`, clear cookies for localhost. After changing `backend\.env`, run `php artisan config:clear`. |
| Login says "Too many attempts" | Wait one minute (login throttling). |
| Forgot the admin password | `php artisan cms:create-admin` with the same email. |
| Uploaded images don't show | Run `php artisan storage:link` in `backend` (re-run it after moving the project folder). Check `APP_URL=http://127.0.0.1:8000`. |
| Upload error "file must not be greater than…" | Images must be ≤ 4 MB. Also check `upload_max_filesize` and `post_max_size` (≥ 8M) in `php.ini`. |
| "Cannot reach the payment server" on Donate | Start `npm run server` and set `STRIPE_SECRET_KEY` in the root `.env`. |
| `'php' is not recognized` | Add PHP's folder (e.g. `C:\xampp\php`) to PATH and open a new CMD window. |
| Changes don't appear on the site | Make sure the page/section/program/announcement is **Published**, then refresh the page. |
| Port 8000 or 5173 already in use | `php artisan serve --port=8001` and set `LARAVEL_URL=http://127.0.0.1:8001`. Vite picks another port automatically. |
