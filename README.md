# Stream Holding website and admin portal

The public website for Stream Holding (Home, About, Sectors, Portfolio, Media, Contact, Privacy policy) and the admin portal the owner uses to change it: hero background (3D Earth, video, photo or colour), the text, background, fonts, text sizes and colours of every page, photos and videos, sectors, companies, offices, menu, settings, users, and contact form messages.

- **Website:** Next.js 16 (App Router) and React 19
- **Admin portal and content API:** Payload CMS 3.97, served by the same app at `/admin`
- **Database:** SQLite file on a developer's computer, PostgreSQL in production
- **Uploads:** `./media` folder on a developer's computer, an S3-compatible bucket in production
- **3D Earth:** plain WebGL with NASA maps in `public/earth/`, with a still image fallback

The owner's guide is in [docs/OWNER_GUIDE.md](docs/OWNER_GUIDE.md). Putting the site live on Hostinger is in [docs/DEPLOY_HOSTINGER.md](docs/DEPLOY_HOSTINGER.md). The development plan, with the content model and roles, is in [docs/DEVELOPMENT_PLAN.md](docs/DEVELOPMENT_PLAN.md).

## Run it on your computer

You need Node.js 20.9 or newer and npm.

```bash
npm install
cp .env.example .env
```

Fill in `.env`: `PAYLOAD_SECRET` and `PREVIEW_SECRET` (long random strings, for example from `openssl rand -hex 32`), and `SEED_OWNER_EMAIL` and `SEED_OWNER_PASSWORD` for the first owner account. Then load the current content and start the site:

```bash
npm run seed
npm run dev
```

The website is at http://localhost:3000 and the admin portal at http://localhost:3000/admin. Sign in with the seed owner account.

`npm run seed` only runs on an empty database. It creates the owner account, uploads the logo, photos and company logos from `src/seed/images`, and fills every page, sector, company and office with Stream Holding's content. To start again from scratch, delete `stream-holding.db` and the `media` folder, then run it again.

npm 11 may warn that it skipped esbuild's install script. That is fine: nothing here needs it.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm run seed` | Fills an empty database with the current content and the owner account |
| `npm run email:test -- you@example.com` | Sends a test email with the current email settings and prints why if it can't |
| `npm run build` | Production build (reads the database to pre-render the pages) |
| `npm run build:prod` | Applies database migrations, then builds. Use this on production (PostgreSQL) |
| `npm start` | Serves the production build on port 3000 |
| `npm run test` | Integration tests (roles, publishing, privacy, delete protection, contact form checks, theme, page design). They use their own database |
| `npm run test:e2e` | Browser tests with Playwright. Run `npx playwright install chromium` once first, or use an installed Google Chrome: `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm run generate:types` | Rewrites `src/payload-types.ts` after a change to collections or globals |
| `npm run generate:importmap` | Rewrites the admin import map after adding admin components |
| `npm run payload -- <command>` | Payload's command line, for example `migrate:create` |

## How content reaches the website

- Every page global (hero, key facts, About, Sectors, Portfolio, Media, Contact, privacy policy, menu and footer, site settings) and every sector, company and office has **drafts and versions**. Edits save as drafts; visitors only ever see the published version. Up to 50 versions are kept and any can be restored.
- **Publishing rights:** owners publish; editors publish only if "Can publish" is ticked on their account; viewers only read. This is enforced on the server in `src/hooks/publishRule.ts`, not just hidden in the interface.
- **Live preview:** the editor's eye button shows the real website beside the form, with the draft applied, at desktop, tablet and phone sizes. It runs through `/next/preview`, which needs a signed-in user and `PREVIEW_SECRET`.
- **Caching:** the pages are built once and served from cache. When something is published, uploaded or deleted, `src/hooks/revalidate.ts` refreshes them at once. They also refresh every hour as a safety net. Saving a draft never touches the public pages.
- **Contact form:** a server action (`src/app/(frontend)/contact/actions.ts`) checks the fields, drops bots through a hidden field, limits each address to 5 messages per 10 minutes, saves the message to the Inbox and emails an alert to the address in Site settings (or `CONTACT_ALERT_EMAIL`). Without SMTP settings the alert is written to the server log.

## Light and dark theme

The switch is in the website's header. Everyone starts in the light theme, whatever their device is set to. A visitor's choice is remembered in their own browser (`localStorage`) and never sent to the server, so pages stay cached.

- `src/lib/theme.ts` has the logic, including the small script in `<head>` that sets the theme before the page is drawn, so it never flashes the wrong colours.
- `styles.css` names every themed colour at the top, once for light and once for dark. Use those names in new styles (`--surface`, `--ink`, `--accent`) instead of fixed colours, and they work in both.
- Logos are drawn in dark ink, so in the dark theme they sit on a white plate.
- Pages always print in the light colours.
- The admin portal is separate: each user picks its theme on their account page.

## The look of each page

Every page has a background and its own fonts, text sizes, weights and colours in the admin portal, on top of settings for the whole website. Nothing is stored for a page that keeps the original design.

- `src/lib/textStyles.ts` lists the fonts, and the texts and parts of each page. It checks what was saved (unknown keys, odd values and anything that is not a `#rrggbb` colour are dropped) and writes the rest as CSS variables such as `--headline-size`. It also picks readable word colours for the background someone chose.
- `src/components/PageFrame.tsx` wraps each page. It draws the background and puts those variables on `.page-<name>`, so one page's settings never reach another.
- `styles.css` draws every text from its variables and falls back to the original design: `font-size: calc(46px * min(var(--headline-size, 1), var(--cap)))`. `--cap` stops very large sizes on phones.
- `src/globals/design.ts` adds the tabs to each page's settings, and `src/admin/TextStylesField.tsx` is the panel for them.
- `src/lib/fonts.ts` loads the fonts at build time and serves them from our own server. Browsers download only the ones a page uses.

**To make a new text or part adjustable,** add it to `PAGE_TEXTS` or `PAGE_PARTS` in `textStyles.ts` and use its variables in `styles.css`. No database change is needed. The tests fail if one is missing: `npm test` compares the two files, and `npm run test:e2e` tries every setting on its page.

## Project structure

```
src/
  app/(frontend)/      website: layout, pages, styles, contact action, preview routes
  app/(payload)/       admin portal and API routes (generated by Payload; do not edit)
  app/sitemap.ts, robots.ts
  app/favicon.ico, icon.png, apple-icon.png   browser tab and phone icons (website and admin portal)
  access/              role checks
  collections/         Users, Media, Sectors, Companies, Offices, Messages
  globals/             Hero, Home facts, About, Sectors, Portfolio, Media, Contact and Privacy pages, Navigation, Site settings
  hooks/               publish rule and page refresh
  components/          website components (header, footer, hero, Earth, gallery, contact form, ...)
  admin/               admin branding, dashboard panel, controls for fonts, sizes and colours
  lib/                 data loading, page design, theme, contact form checks, helpers
  migrations/          PostgreSQL migrations
  seed/                seed script and images
  payload.config.ts
public/brand/          logo for the admin portal
public/earth/          3D Earth maps and still image
tests/                 integration (Vitest) and browser (Playwright) tests
deploy/                Hostinger VPS setup, deploy, rollback and backup scripts
```

## Environment variables

| Variable | Needed | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | `file:./stream-holding.db` locally; `postgres://user:password@host:5432/db` in production |
| `PAYLOAD_SECRET` | yes | Signs sign-in sessions. Long random string; changing it signs everyone out |
| `PREVIEW_SECRET` | yes | Protects the draft preview route |
| `NEXT_PUBLIC_SERVER_URL` | yes | The site's public address without a trailing slash, for example `https://streamdgroup.com`. Used for links, preview, the sitemap and security checks. Needed at build time |
| `MEDIA_DIR` | on a server | Folder for uploads when S3 is not used. Default `./media`. On the Hostinger server it is `/var/www/stream-holding/shared/media`, outside the code, so deploys never touch it |
| `SEED_OWNER_EMAIL`, `SEED_OWNER_PASSWORD` | for the seed | First owner account. Remove from production after the first run |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | production | Media storage. Leave `S3_BUCKET` empty to store uploads in `./media`. `S3_ENDPOINT` is for non-AWS providers such as Cloudflare R2 or DigitalOcean Spaces |
| `NOINDEX` | on a preview | `true` keeps the site out of search engines: robots.txt blocks everything, pages carry a noindex tag, files a noindex header. On the Hostinger server, `set-domain.sh --preview` sets it and going live clears it. Needs a rebuild to take effect |
| `S3_CLIENT_UPLOADS` | on Vercel | `true` sends uploads straight from the browser to the bucket. Needed where the host caps request size. Add the site's address to the bucket's CORS rules |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | production | Contact form alerts and password reset emails. The live site sends through Resend: `smtp.resend.com`, port 465, user `resend`, the API key as password (see docs/DEPLOY_HOSTINGER.md, section 8). Unencrypted connections are refused |
| `CONTACT_ALERT_EMAIL` | optional | Alert address used when Site settings has none |

## Database and migrations

- **On a developer's computer (SQLite)** Payload updates the database structure automatically while `npm run dev` runs.
- **In production (PostgreSQL)** the structure only changes through migration files in `src/migrations`. Automatic changes are switched off for PostgreSQL in `src/payload.config.ts`.

After changing a collection or global:

1. Run `npm run generate:types`.
2. Create a migration against a PostgreSQL database that is up to date with the existing migrations:
   `DATABASE_URL=postgres://... npm run payload -- migrate:create describe-the-change`
3. Read the generated file, then commit it with the code change.
4. The next deploy applies it (`npm run build:prod` runs `payload migrate` first).

`docker-compose.yml` starts a local PostgreSQL for this (`docker compose up -d`; the connection string is in the file). Any PostgreSQL 15 or newer works; the migration was generated and tested on PostgreSQL 17.

Do not run `npm run payload -- migrate` against the local SQLite file: the migrations are written for PostgreSQL.

## Deploy to production

**The site is going on a Hostinger VPS.** Follow [docs/DEPLOY_HOSTINGER.md](docs/DEPLOY_HOSTINGER.md): the scripts in `deploy/` set up the server, deploy, roll back and back up. On that server, uploads are kept on the server's own disk (`MEDIA_DIR`), so S3 is not needed.

The rest of this section covers other hosts. You need a PostgreSQL database, an S3-compatible bucket, an SMTP account for email, and a host that runs Node.js (a virtual server, a container platform or Vercel). For a UAE-based company, a provider with a UAE region keeps data in the country.

1. Create the database and the bucket. Make the bucket private; Payload serves files through `/api/media/file/...`, which applies its access rules.
2. Set the environment variables above on the host. Use new random values for `PAYLOAD_SECRET` and `PREVIEW_SECRET`.
3. Build with `npm ci && npm run build:prod`. The build needs to reach the database: it applies migrations and pre-renders the pages from the content.
4. Start with `npm start` behind HTTPS (a reverse proxy such as Nginx or Caddy, or the platform's own).
5. Load the content once: with `SEED_OWNER_EMAIL` and a strong `SEED_OWNER_PASSWORD` set, run `npm run seed` against the production database. Sign in, change the password, then remove the two `SEED_` variables. Run `npm run build` (or redeploy) afterwards so the cached pages include the content. Alternatively skip the seed: on an empty database `/admin` asks you to create the first account, which becomes the owner.
6. Test: publish a change to the hero, upload a photo, send a contact form message and check the alert email.
7. Point the website records for streamdgroup.com to the new host. Leave the email (MX) records alone.

**Docker.** The `Dockerfile` builds a small standalone image. Database and secret go in as BuildKit secrets, not build arguments, so they are not stored in the image:

```bash
docker build \
  --secret id=database_url,env=DATABASE_URL \
  --secret id=payload_secret,env=PAYLOAD_SECRET \
  --build-arg NEXT_PUBLIC_SERVER_URL=https://streamdgroup.com \
  -t stream-holding .
docker run -p 3000:3000 --env-file .env.production stream-holding
```

Use S3 for uploads with Docker: files written inside a container are lost when it is replaced.

**Vercel.** Set the build command to `npm run build:prod`, use a hosted PostgreSQL, set `S3_CLIENT_UPLOADS=true` and allow the site's address in the bucket's CORS rules. The contact form rate limit is kept in each server's memory, so it is looser on serverless hosts.

**Old addresses.** The old WordPress pages `/about/`, `/portfolio/` and `/contact/` keep working. `/sample-page` goes to Home and `/wp-admin` to the new admin portal (see `next.config.ts`).

## Backups

- **Database:** daily automatic backups (most managed PostgreSQL services include them), kept for at least 30 days. Manual backup: `pg_dump "$DATABASE_URL" > stream-holding-$(date +%F).sql`.
- **Uploads:** turn on versioning on the bucket, or copy it to a second bucket on a schedule.
- **Content mistakes** do not need a backup: every page and list item keeps its last 50 versions in the admin portal.

## Security notes

- Sign-ins end 24 hours after signing in, even for someone who is active (`src/hooks/sessionLimit.ts`). Five wrong passwords lock the account for 15 minutes.
- Only owners manage users and site settings and delete content. A file the website is using cannot be deleted.
- Draft preview needs a signed-in user and the preview secret. Drafts, versions and messages are never readable without signing in.
- The contact form cannot write to the database directly through the API; only the website's server action can.
- Keep `.env` out of version control (it is in `.gitignore`).

## Credits and licences to check before launch

- Earth imagery: NASA Earth Observatory (Blue Marble, Black Marble). NASA imagery is generally free to use with credit, which the footer gives; confirm this suits a commercial site before launch, or replace the files in `public/earth/`.
- Photos and logos come from the current streamdgroup.com website and the companies' own sites. Confirm the right to use each, or replace them in the admin portal.
