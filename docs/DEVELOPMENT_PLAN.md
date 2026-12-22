# Stream Holding website and admin portal: development plan

This plan turns the approved design and build plan into a working application.
It is the engineering companion to the owner-facing build plan doc and the clickable demo.

- Design reference: the design canvas (5 website pages, 3 admin screens)
- Build plan for the owner: Next.js + Payload CMS, about 10 weeks including content and launch
- Clickable demo: the prototype the owner approved

## Status: built (18 December 2026)

All phases below are complete. What was checked:

- Type check, lint and production build pass; the standalone (Docker) server serves every page, the admin and uploads.
- 13 integration tests pass: publishing rights, viewer restrictions, owner-only settings and users, drafts hidden from visitors, private inbox, delete protection for files in use, contact form checks.
- In the browser, at desktop and phone sizes: all five pages, the mobile menu, the gallery lightbox, the contact form (errors, success, message saved, alert sent), the live 3D Earth with office markers.
- In the admin portal: sign-in, dashboard panel, live preview of a draft, publish, revert; a video uploaded and set as the hero background, then paused from the page; a file in use refused for deletion.
- On the production build: a draft save leaves the public page alone; publishing the hero or an office updates the page at once.
- On PostgreSQL 17: both migrations (initial, then the privacy page) apply on a fresh database and as an upgrade, the seed runs, and every page renders. Public pages set no cookies.

Added on 22 December 2026: a light and dark theme for the website, the emblem as browser and phone icon, and the site's own page for addresses that do not exist (visitors were getting Next's plain default). Checked in Google Chrome on every page in both themes: the light design is unchanged apart from the switch, all text on plain backgrounds has readable contrast, there is no flash of the wrong theme, and printing uses the light colours.

Also added on 22 December 2026: sectors and portfolio on separate pages, and a look of its own for every page. In the admin portal each page has a background (photo or colour), and a font, size, weight and colour for each kind of text, for buttons, cards and other parts, with settings for the whole website behind them. Words that were fixed in the code (form labels, footer links, the "Page not found" page) can be edited too. Checked in Google Chrome in both themes, on computer and phone sizes: nothing changes until something is set, every setting changes only its own text, words stay readable on every colour tried, and the largest size in two wide fonts fits from 320 to 1440 px. The migration was tested on PostgreSQL 17 as an upgrade with content and on an empty database. Not yet checked in Safari or on real phones.

Hosting: a Hostinger VPS (KVM 2 recommended), set up by the scripts in `deploy/` and the guide in `docs/DEPLOY_HOSTINGER.md`. The release process (first deploy with seed, later deploys, pruning, rollback, automatic recovery from a release that will not start, backup and restore) was rehearsed against PostgreSQL. The server-setup scripts have not yet run on a real server.

Still to do before launch: buy the VPS, run the setup, set up the sending mailbox, confirm image rights (NASA imagery, photos), and point the domain.

## 1. What "done" means

The project is complete when all of the following are true:

1. `npm run build` succeeds with no type errors.
2. A fresh install runs with `npm run seed` and shows the full site with Stream Holding's real content.
3. All six public pages render on desktop and phone widths: Home, About, Sectors, Portfolio, Media, Contact.
4. The owner can sign in to `/admin` and, without a developer:
   - change the hero headline, text, buttons and background (3D Earth, video, photo or plain colour), with a live preview, and publish it;
   - upload photos and videos to the media library and use them in the hero and the Media page gallery;
   - edit About, Sectors, Portfolio companies and partners, Key facts, Offices, Menu and footer, and site settings;
   - read contact form messages in an inbox;
   - add users with roles (Owner, Editor, Viewer).
5. Drafts never reach visitors until published; every publish keeps a version that can be restored.
6. The contact form stores messages, rejects spam, and emails an alert when SMTP is configured.
7. The 3D Earth runs on capable devices and falls back to a still image for Reduce Motion, no WebGL, or a failed texture load.
8. SEO basics are in place: per-page titles and descriptions, sitemap, robots file, company structured data, and redirects from the old WordPress addresses.
9. The README explains local setup, environment variables, seeding, and deployment to production (PostgreSQL plus S3-compatible storage).

## 2. Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19 | Versions pinned by Payload's 3.97 blank template |
| CMS and admin portal | Payload CMS 3.97 | Runs inside the same Next.js app at `/admin` |
| Database | SQLite locally, PostgreSQL in production | Chosen by `DATABASE_URL` (`file:` or `postgres://`) |
| Media storage | Local `media/` folder locally, S3-compatible bucket in production | `@payloadcms/storage-s3`, enabled when `S3_BUCKET` is set |
| Images | Payload image sizes via sharp, served with `next/image` | WebP sizes for every upload |
| Email | Nodemailer adapter | Enabled when `SMTP_HOST` is set; otherwise alerts are logged |
| Live preview | `@payloadcms/live-preview-react` | Draft changes render in the admin's preview pane |
| 3D Earth | Plain WebGL client component | NASA maps in `public/earth/`, still image fallback |
| Styling | One hand-written stylesheet with custom properties | No UI framework; matches the design tokens |
| Fonts | Inter and Space Grotesk via `next/font/google`, and 12 more to choose from in the admin portal | Self-hosted at build time; browsers download only the ones in use |

## 3. Code structure

```
src/
  app/
    (frontend)/          public website: layout, pages, styles, contact action
    (payload)/           Payload admin and API routes (generated by Payload)
    sitemap.ts, robots.ts
  access/                role checks shared by collections and globals
  collections/           Users, Media, Sectors, Companies, Offices, Messages
  globals/               Hero, HomeFacts, AboutPage, SectorsPage, PortfolioPage, MediaPage, ContactPage, PrivacyPage, Navigation, SiteSettings
  components/            site components (SiteHeader, Footer, Hero, EarthGlobe, OfficeChips, Gallery, ContactForm, ...)
  admin/                 admin portal customisations (logo, icon, dashboard panel)
  hooks/                 publish rule and page refresh on publish
  lib/                   data loading (getPayload helpers), contact form checks, helpers
  migrations/            PostgreSQL migrations
  seed/                  seed script and seed images
  payload.config.ts
public/earth/            3D Earth textures and still image
docs/                    this plan
```

## 4. Content model

### Globals (one record each, all with drafts and versions)

| Global | Fields |
| --- | --- |
| Hero | background (earth, video, photo, colour), video (media), photo (media), darkness 0 to 80, eyebrow, headline, text, primary button (label, link), secondary button (label, link), show office clocks |
| Home facts | four facts, each a value, a unit and a label |
| About page | eyebrow, headline, paragraphs, photo, highlight figure and label, vision, mission, values |
| Sectors page | eyebrow, headline, introduction |
| Portfolio page | eyebrow, headline, call-to-action title, text and button, words for companies without a website |
| Media page | eyebrow, headline, film (media), film photo, label and title, words for no film and an empty gallery, gallery title |
| Contact page | eyebrow, headline, form title, form labels and button, success message, note under the form |
| Privacy policy page | headline, last updated words and date, policy text (rich text: headings, lists, bold, italic, web and email links) |
| Navigation | menu links (label, link), call-to-action button, footer blurb, footer link groups, contact column words, copyright line |
| Site settings | site name, logo, default meta title and description, share image, contact email for form alerts, words on the "Page not found" page |

The About, Sectors, Portfolio, Media, Contact and Privacy pages also have:

- **backdrop:** photo (media), fade 0 to 95, area (whole page or top), look (follow the theme or always dark), or a background colour;
- **textStyles:** one JSON field with the fonts, sizes, weights and colours that differ from the original design (see `src/lib/textStyles.ts`). Hero, Home facts, Navigation and Site settings have it too; the one in Site settings applies to the whole website;
- **search:** page title and description for search engines.

### Collections

| Collection | Fields | Admin |
| --- | --- | --- |
| Users | email, password, name, role (owner, editor, viewer), can publish | Owners manage users |
| Media | file (images and videos), alt text, caption, show in Media gallery, gallery order, focal point | Image sizes: thumbnail, card, hero |
| Sectors | name, description, icon, photo, order | Ordered list |
| Companies | name, logo, country tag, website, type (group company or partner), order | Ordered list |
| Offices | city, label, address, phone, email, time zone, latitude, longitude, order | Feeds Contact, footer, clocks and Earth markers |
| Messages | name, phone, email, subject, message, status (new, read, replied), received at | Read-only for content; status editable |

## 5. Roles and permissions

| Action | Owner | Editor | Viewer | Public |
| --- | --- | --- | --- | --- |
| Read published content | yes | yes | yes | yes |
| Read drafts and versions | yes | yes | yes | no |
| Create and edit content, upload media | yes | yes | no | no |
| Publish | yes | only if "can publish" is ticked | no | no |
| Delete content | yes | no | no | no |
| Read and update messages | yes | yes | read only | no |
| Manage users and site settings | yes | no | no | no |
| Submit the contact form | n/a | n/a | n/a | yes, through the site only |

Publishing is enforced in a `beforeChange` hook: a document saved with `_status: 'published'` by a user without publish rights is rejected.

## 6. Pages

| Route | Content | Notes |
| --- | --- | --- |
| `/` | Hero (Earth, video, photo or colour background; office clocks), key facts | Hero uses live preview in the admin |
| `/about` | Story, photo with 3D tilt, figures, vision, mission, values | |
| `/sectors` | Sectors | Saved links to `/portfolio#sectors` open this page |
| `/portfolio` | Group companies and partners, call to action | Keeps the old `/portfolio/` address |
| `/media` | Featured video, photo gallery from media marked "show in gallery" | |
| `/contact` | Offices (`#offices`), contact form (`#message`) | Server action writes to Messages |
| `/privacy` | Privacy policy | Linked from the footer and the contact form; starter text seeded, to be checked by the client |
| `/sitemap.xml`, `/robots.txt` | Generated | |

Every page is responsive: one column on phones. The header collapses to a menu button below 1024 px, the Home hero puts the Earth beside the text from 1100 px, and the About and Contact pages use two columns from 960 px.

## 7. Admin portal

- Branding: Stream Holding logo on the login screen and sidebar, brand colours, "Stream Holding admin" page titles.
- Dashboard panel: hero status (live or unpublished changes), quick links (edit hero, upload media, offices, messages), count of new messages.
- Hero editor: Payload's global editor with live preview of the Home page at desktop and phone sizes.
- Navigation groups: Website (Hero, Home facts, About, Sectors, Portfolio, Media, Contact and Privacy pages), Content (Sectors, Companies, Offices), Library (Media), Inbox (Messages), Settings (Navigation, Site settings, Users).
- Versions: up to 50 versions per global and per document, restore from the Versions tab.

## 8. Phases and tasks

### Phase 1: Foundation
- [x] Scaffold from Payload's blank template (Next.js 16, Payload 3.97, SQLite)
- [x] Add PostgreSQL adapter selected by `DATABASE_URL`, S3 storage and SMTP email behind env vars
- [x] Ignore `.env`, the local database and uploads in git
- Accept: `npm run dev` serves `/` and `/admin`

### Phase 2: Content model and roles
- [x] Collections: Users (roles), Media (sizes, video support), Sectors, Companies, Offices, Messages
- [x] Globals: Hero, Home facts, About page, Portfolio page, Media page, Contact page, Navigation, Site settings
- [x] Access helpers and publish rule; drafts and versions on all globals
- Accept: types generate; an Editor without publish rights cannot publish

### Phase 3: Seed
- [x] Seed script creates the owner account from `.env`, uploads logo, photos and company logos, and fills every global and collection with the current site's content
- Accept: `npm run seed` on an empty database gives the full site

### Phase 4: Layout and styles
- [x] Design tokens, fonts, global styles, header with mobile menu, footer with offices and links, skip link
- Accept: header and footer match the design at 1440 px and work at 375 px

### Phase 5: Home
- [x] Hero with the four background types, darkness, office clocks, buttons, pause control for video
- [x] 3D Earth client component with still fallback and office markers from Offices
- [x] Key facts band
- Accept: switching the hero background in the admin changes the page after publishing

### Phase 6: Inner pages
- [x] About, Portfolio, Media and Contact pages from their globals and collections
- Accept: every editable field in the content model appears on its page

### Phase 7: Contact form
- [x] Server action with validation, honeypot and rate limit; stores a Message; emails an alert when SMTP is set
- Accept: a submission appears in the admin inbox; spam attempts are rejected

### Phase 8: Admin portal
- [x] Branding, dashboard panel, navigation groups, live preview for the hero and pages
- Accept: the owner can change and publish the hero while watching the preview

### Phase 9: SEO and accessibility
- [x] Metadata from Site settings and pages, sitemap, robots, Organization JSON-LD, redirects
- [x] Keyboard focus, contrast, alt text, Reduce Motion for Earth, video and animations
- Accept: no missing alt text; pages pass a keyboard walk-through

### Phase 10: Testing
- [x] Type check and production build
- [x] Browser walk-through of all pages at desktop and phone widths
- [x] Admin walk-through: edit and publish hero, upload media, edit an office, read a message, role restrictions
- [x] Integration test for the publish rule and the contact action

### Phase 11: Handover
- [x] README: setup, env vars, seeding, deployment, backups
- [x] Owner guide: everyday tasks in the admin portal

## 9. Environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `DATABASE_URL` | SQLite file locally, PostgreSQL in production | `file:./stream-holding.db` or `postgres://...` |
| `PAYLOAD_SECRET` | Signs sessions; long random string | generated |
| `NEXT_PUBLIC_SERVER_URL` | Public site address, used for links, preview and sitemap | `http://localhost:3000` |
| `SEED_OWNER_EMAIL`, `SEED_OWNER_PASSWORD` | First owner account created by the seed | set locally only |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Production media storage | optional |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Contact form alerts | optional |

## 10. Deployment

1. Create a PostgreSQL database and an S3-compatible bucket.
2. Set the environment variables above on the host.
3. Run `npm run build:prod` (applies migrations, then builds), then `npm start`, or build the Docker image. See the README.
4. Run the seed once, or enter content in the admin portal.
5. Point streamdgroup.com's website records to the new host; leave email records unchanged.

## 11. Later, outside this build

- Arabic version with right-to-left layout (Payload localization is ready for it)
- Two-step sign-in for the admin (plugin or identity provider)
- Video streaming service (Mux or Cloudflare Stream) for adaptive hero video
- Scheduled publishing (needs a job runner on the host)

## 12. Risks

| Risk | Mitigation |
| --- | --- |
| NASA imagery use on a commercial site | Legal check before launch; swap textures in `public/earth/` if needed |
| Large hero video slows the page | Recommend 10 to 20 s, under 15 MB; poster image always shown first |
| Content arrives late | Seeded content keeps the site complete; owner edits later |
