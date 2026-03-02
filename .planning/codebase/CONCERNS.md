# Codebase Concerns

**Analysis Date:** 2026-03-02

## Tech Debt

### IndexedDB Singleton Pattern
- **Issue:** The `DBManager` singleton in `src/db/config.ts` uses a static instance that persists across hot module reloads during development
- **Files:** `src/db/config.ts`
- **Impact:** Database connections may not refresh properly after code changes in dev mode, causing stale data issues
- **Fix approach:** Add development detection or implement proper connection lifecycle management

### Console Logging in Production Code
- **Issue:** Multiple `console.error` calls used for error handling without proper error tracking service
- **Files:** `src/pages/Flyers.tsx:341`, `src/pages/Settings.tsx:66,96,112`, `src/pages/Certificates.tsx:207`, `src/pages/Templates.tsx:176`, `src/db/seed.ts:604,619,622,665`
- **Impact:** Errors are not captured in production; no visibility into production issues
- **Fix approach:** Integrate error tracking service (e.g., Sentry) or implement proper logging infrastructure

### Hardcoded Seed Data in Production
- **Issue:** Development member data is conditionally included in production seed data via `import.meta.env.DEV`
- **Files:** `src/db/seed.ts:590`
- **Impact:** Configuration relies on build-time environment rather than explicit production data seeding
- **Fix approach:** Separate dev and production seed data configurations explicitly

### Date Parsing Workaround
- **Issue:** Date strings use string replacement `m.sobrietyDate.replace('-', '/')` to handle date parsing inconsistencies
- **Files:** `src/pages/Flyers.tsx:59`
- **Impact:** Fragile date handling that may break across different browsers/locales
- **Fix approach:** Use a consistent date library or standardize ISO date format handling

### Nullable Return Without Handling
- **Issue:** `useSettings` hook returns `null` when setting not found without clear error state
- **Files:** `src/hooks/useSettings.ts:48`
- **Impact:** Calling code must handle null values; no distinction between "not found" and "loading"
- **Fix approach:** Return discriminated union type with loading/error/null states

## Known Bugs

### Import Validation Missing
- **Issue:** Binary import in `Settings.tsx` deserializes data without schema validation
- **Files:** `src/pages/Settings.tsx:80-85`, `src/utils.ts:85-120`
- **Impact:** Corrupted or malicious `.bin` files could crash the app or inject invalid data
- **Workaround:** Users must trust imported files; no verification before import

### Missing Input Sanitization
- **Issue:** Group name and member names are not sanitized before storage
- **Files:** `src/pages/Settings.tsx:47-50`, `src/components/members/MemberForm.tsx`
- **Impact:** Potential for XSS if data is rendered in HTML context without escaping
- **Workaround:** React escapes content by default, but explicit sanitization adds defense in depth

### Database Migration Not Implemented
- **Issue:** IndexedDB schema version increments without migration logic; upgrade callback recreates stores
- **Files:** `src/db/config.ts:51-65`
- **Impact:** Schema version changes will wipe existing user data
- **Workaround:** Version has not been incremented yet, but future changes will cause data loss

## Security Considerations

### Binary Export Contains Full Data
- **Issue:** Export functionality serializes all member data without encryption
- **Files:** `src/utils.ts:29-70`
- **Risk:** Exported `.bin` files contain PII (member names, sobriety dates) in plain text
- **Current mitigation:** None
- **Recommendations:** Add optional password protection or encryption for exports

### No Authentication/Authorization
- **Issue:** Application has no user authentication; anyone with browser access can view/modify data
- **Files:** Entire application (client-side only)
- **Risk:** Sensitive member sobriety information is exposed to any user
- **Current mitigation:** None (assumes trusted internal use)
- **Recommendations:** Add authentication if deploying in multi-user environment

### IndexedDB Accessible to Browser Extensions
- **Issue:** Data stored in IndexedDB can be accessed by browser extensions with appropriate permissions
- **Files:** `src/db/config.ts`
- **Risk:** Malicious extensions could read/write member data
- **Current mitigation:** None
- **Recommendations:** Consider encrypting data at rest if using in sensitive context

## Performance Bottlenecks

### Large Template Rendering
- **Issue:** Flyer templates render at full resolution (e.g., 1080x1464px) in DOM, causing memory issues with multiple templates
- **Files:** `src/pages/Flyers.tsx:27-100`
- **Cause:** Full-size images loaded for each template preview; no virtualized list
- **Improvement path:** Implement virtualization or downscale previews for list view

### No Pagination on Member List
- **Issue:** All members loaded into memory at once via `getAll()`
- **Files:** `src/db/repository/members.ts`, `src/hooks/members/useMembers.ts`
- **Cause:** Repository loads entire dataset without pagination or cursor-based loading
- **Improvement path:** Add pagination support to repository and implement virtual scrolling

### Binary Serialization Memory Usage
- **Issue:** Export creates entire blob in memory before download
- **Files:** `src/utils.ts:29-70`
- **Cause:** No streaming; large member lists or many templates could cause OOM
- **Improvement path:** Use Streams API for large exports

## Fragile Areas

### Custom Binary Format
- **Issue:** `serializeData`/`deserializeData` use custom binary format with string separator
- **Files:** `src/utils.ts:27-120`
- **Why fragile:** Separator `---BIN---` could theoretically appear in binary data; no magic bytes or format versioning beyond JSON
- **Safe modification:** Add proper binary format with magic bytes and version header
- **Test coverage:** No tests for serialization edge cases

### Seed Transaction Race Condition
- **Issue:** Global `isSeeding` flag prevents concurrent seeds but uses module-level state
- **Files:** `src/db/seed.ts:597,621-625`
- **Why fragile:** Flag doesn't persist; concurrent calls from different components could race
- **Safe modification:** Use mutex pattern or proper transaction queue

### Element Position Calculations
- **Issue:** Template element positions use absolute pixel values; no responsive scaling
- **Files:** `src/pages/Flyers.tsx`, `src/db/seed.ts`
- **Why fragile:** Templates designed for specific dimensions; changing display size breaks layout
- **Safe modification:** Add scale factor based on container vs template dimensions

## Scaling Limits

### IndexedDB Storage
- **Current capacity:** Browser-dependent, typically 50-80% of disk space
- **Limit:** No quota management; could fill user disk if many large template images stored
- **Scaling path:** Implement storage quota monitoring and cleanup for old templates

### In-Memory State
- **Current capacity:** Limited by browser JS heap (typically 2-4GB)
- **Limit:** Large member lists or many open modals could exhaust memory
- **Scaling path:** Implement virtual scrolling and lazy loading

## Dependencies at Risk

### Zod v4 (Experimental)
- **Risk:** Using `zod@^4.3.5` which appears to be an experimental/pre-release version
- **Files:** `package.json:25`
- **Impact:** API may change; potential breaking changes in future updates
- **Migration plan:** Monitor stable v4 release or migrate to stable v3 if needed

### Motion (formerly Framer Motion)
- **Risk:** `motion@^12.26.2` - major version numbers changed after rebranding
- **Files:** `package.json:18`
- **Impact:** API changes between major versions could break animations
- **Migration plan:** Pin to specific version and test thoroughly on updates

### html-to-image / jsPDF
- **Risk:** Client-side PDF generation libraries can have inconsistent rendering
- **Files:** `package.json:15-16`
- **Impact:** PDF export may have layout issues across browsers
- **Migration plan:** Consider server-side PDF generation for complex documents

## Missing Critical Features

### Data Backup Strategy
- **Problem:** Export is manual; no automatic backups
- **Blocks:** Disaster recovery; users must remember to export regularly
- **Priority:** Medium

### Audit Trail
- **Problem:** No logging of who changed what data
- **Blocks:** Compliance requirements; troubleshooting user issues
- **Priority:** Low (internal tool)

### Offline Capability
- **Problem:** No service worker for true offline use
- **Blocks:** Using app without internet (though currently works offline since client-side)
- **Priority:** Low (already works offline)

## Test Coverage Gaps

### Repository Layer
- **What's not tested:** IndexedDB repository methods (getById, add, update, delete)
- **Files:** `src/db/repository/base.ts`, `src/db/repository/members.ts`, `src/db/repository/settings.ts`, `src/db/repository/templates.ts`
- **Risk:** Data corruption could go unnoticed; migration issues undetected
- **Priority:** High

### Serialization/Deserialization
- **What's not tested:** Binary format handling, edge cases in serialize/deserialize
- **Files:** `src/utils.ts:29-158`
- **Risk:** Export/import could corrupt data without detection
- **Priority:** High

### Integration: Settings Import Flow
- **What's not tested:** Full import flow with validation
- **Files:** `src/pages/Settings.tsx:75-99`
- **Risk:** Import errors not caught before corrupting database
- **Priority:** Medium

### Component: Date Handling
- **What's not tested:** Various date formats and edge cases
- **Files:** `src/utils.ts:133-158`, `src/pages/Flyers.tsx:59-65`
- **Risk:** Date parsing could break for unusual formats
- **Priority:** Low

---

*Concerns audit: 2026-03-02*
