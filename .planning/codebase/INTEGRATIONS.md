# External Integrations

**Analysis Date:** 2026-03-02

## APIs & External Services

**No External APIs**
- This is a purely client-side application
- No REST or GraphQL API calls are made
- No external service SDKs integrated

## Data Storage

**Local Database:**
- IndexedDB (browser-native NoSQL database)
- Database name: `aa-admin-db`
- Version: 4
- Tables (Object Stores):
  - `members` - Member records with auto-increment ID
  - `settings` - Key-value settings storage
  - `templates` - Certificate templates with type index
- Implementation: `src/db/config.ts`, `src/db/DBProvider.tsx`

**File Storage:**
- Browser localStorage (for theme preferences via `useThemeColor` hook)
- No cloud storage integration

**Caching:**
- None - data is persisted directly in IndexedDB

## Authentication & Identity

**No Authentication**
- Application has no user authentication
- No auth providers (Auth0, Clerk, Firebase Auth, etc.)
- Access is unrestricted to anyone who opens the application

## Monitoring & Observability

**Error Tracking:**
- None - no external error tracking service (Sentry, Bugsnag, etc.)

**Logs:**
- Browser console logging only
- No remote log aggregation

## CI/CD & Deployment

**Hosting:**
- Static file deployment (dist folder)
- No specific platform configured

**CI Pipeline:**
- None detected (no GitHub Actions, GitLab CI, etc.)
- Manual build: `pnpm build` produces `dist/` folder

## Environment Configuration

**Required env vars:**
- None required - all configuration is static

**Secrets location:**
- Not applicable - no secrets in this application

## Webhooks & Callbacks

**Incoming:**
- None - no webhook endpoints

**Outgoing:**
- None - no HTTP requests to external services

## External Fonts

**Google Fonts (loaded in `index.html`):**
- Inter (primary font)
- Dancing Script
- Great Vibes
- Lora
- Merriweather
- Montserrat
- Oswald
- Pacifico
- Playfair Display
- Roboto

Loaded via `<link>` tags with `crossorigin="anonymous"`

## CDN Resources

**None** - all assets are either:
- Bundled by Vite
- Loaded from Google Fonts
- Local files in `/public/`

---

*Integration audit: 2026-03-02*
