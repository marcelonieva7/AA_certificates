# Pitfalls Research

**Domain:** React Admin Panel with IndexedDB
**Researched:** 2026-03-02
**Confidence:** MEDIUM

---

## Critical Pitfalls

### Pitfall 1: Loading Entire IndexedDB Store Into Memory

**What goes wrong:**
Fetching all records from an IndexedDB object store on every render causes severe performance degradation. The app becomes unresponsive with datasets as small as 1,000 records.

**Why it happens:**
Developers treat IndexedDB like a synchronous API. `getAll()` returns a promise, but without proper loading states and pagination, components attempt to load everything into React state simultaneously.

**How to avoid:**
- Implement cursor-based pagination in repository layer
- Use IndexedDB indexes for filtering (don't fetch all then filter in JavaScript)
- Add `limit` and `offset` parameters to repository methods
- Virtualize lists for tables with >100 rows

**Warning signs:**
- App freezes when loading member list
- Browser memory grows unbounded
- Network tab shows rapid sequential IndexedDB operations

**Phase to address:**
Data Access Layer Implementation

---

### Pitfall 2: Race Conditions in Async IndexedDB Operations

**What goes wrong:**
Multiple rapid user actions (click save, then click save again) cause data corruption or lost updates. Last write doesn't always win — transactions can interleave unexpectedly.

**Why it happens:**
IndexedDB operations are asynchronous but not sequential by default. Without proper transaction handling or operation queues, concurrent writes to the same record create inconsistent state.

**How to avoid:**
- Implement optimistic updates with rollback capability
- Use single-threaded operation queues for same-record edits
- Add debouncing on form submissions (300ms)
- Store operation timestamps for conflict resolution

**Warning signs:**
- Form data reverts unexpectedly after save
- Console shows transaction aborted errors
- Duplicate records appear in lists

**Phase to address:**
Data Access Layer Implementation

---

### Pitfall 3: Missing Database Version Migration Strategy

**What goes wrong:**
Schema changes (adding/removing object stores, indexes) fail silently in production. The app crashes or data becomes inaccessible after browser cache clears or version increments.

**Why it happens:**
IndexedDB requires explicit version number increments and migration callbacks. Developers skip this during rapid iteration, causing version mismatches between stored database and code expectations.

**How to avoid:**
- Implement `onupgradeneeded` handler with explicit migration paths
- Version database schema semantically (1.0.0, 1.0.1, etc.)
- Log migration failures for debugging
- Test with fresh IndexedDB instance (incognito mode) before release

**Warning signs:**
- `VersionChangeTransaction` errors in console
- App fails to initialize after clearing browser data
- First-time users see errors, returning users work

**Phase to address:**
Database Initialization

---

### Pitfall 4: React State Desync with IndexedDB

**What goes wrong:**
UI shows stale data after mutations. User deletes a record, list doesn't update. User edits a member, old values persist until page refresh.

**Why it happens:**
React state and IndexedDB are separate data stores. Mutations update IndexedDB but don't automatically update React's in-memory state. Developers forget to sync state after successful DB operations.

**How to avoid:**
- Centralize state updates in custom hooks (the pattern this project uses)
- Update React state immediately after IndexedDB success callback
- Use React Query or similar for automatic cache invalidation
- Implement `useEffect` watchers that sync when DB changes

**Warning signs:**
- Users report "I saved but nothing changed"
- Deleted items reappear after navigation
- Form shows old values after edit

**Phase to address:**
State Management Implementation

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Skip index creation for filters | Faster initial dev | Query performance O(n) instead of O(log n) at scale | Never for frequently filtered fields |
| Use localStorage instead of IndexedDB for member data | Simpler API | 5MB limit, no queries, blocks UI | Never for admin panel data |
| Load all data on app start | Simpler state management | Slow startup, high memory | Only when data < 100 records |
| Skip error boundaries around DB operations | Less boilerplate | Unhandled errors crash entire app | Never |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| jsPDF Certificate Generation | Generating PDF synchronously blocks UI | Use `requestAnimationFrame` or web worker for large PDFs |
| Tailwind CSS 4 | Using JIT classes not in theme | Extend theme in CSS, use semantic classes |
| React Router 7 | Not handling route transitions during DB writes | Implement navigation guards or confirm dialogs |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Re-rendering entire list on single item change | 500ms+ lag on member edit | Use `React.memo`, implement item-level update | >50 items in list |
| No virtualization on certificate gallery | DOM memory exhaustion | Use `react-window` or similar | >50 certificates |
| Syncing entire DB on every change | Network-like latency in app | Implement incremental sync, dirty flags | >1000 records |
| Synchronous IndexedDB writes in render | UI freezes | Move all DB operations outside React render cycle | Any write operation |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Storing sensitive member data (SSN, passwords) in IndexedDB | XSS exposes all data | Never store sensitive data client-side; use server-side storage |
| No input sanitization before IndexedDB storage | Stored XSS if data rendered in certificates | Sanitize all user inputs with DOMPurify |
| Exporting entire database to JSON | Data exfiltration via browser extensions | Implement granular export, require confirmation |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No offline indicator | Users don't know when app will fail | Show clear online/offline status |
| No undo for delete | Accidental deletes require re-entry | Implement soft delete with 30-day recovery |
| No bulk operations | 100 deletes = 100 clicks | Add bulk select and delete |
| Long operations show no progress | Users think app is frozen | Implement progress indicators for operations >1s |

---

## "Looks Done But Isn't" Checklist

- [ ] **Member CRUD:** Often missing cascade delete (deleting member leaves orphaned certificates) — verify related data cleanup
- [ ] **Certificate Generation:** Often missing error handling for malformed templates — verify fallback rendering
- [ ] **Search/Filter:** Often implemented client-side after fetching all — verify queries use indexes
- [ ] **Data Export:** Often missing encoding handling for special characters — verify UTF-8 compliance
- [ ] **Dark Mode:** Often doesn't persist preference across sessions — verify IndexedDB or localStorage persistence

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Database corruption | HIGH | Implement database reset with backup export; add version rollback |
| Lost updates from race conditions | MEDIUM | Add operation audit log; implement manual merge UI |
| Migration failure | MEDIUM | Implement fallback to default schema; prompt user to clear data |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Loading entire store into memory | Data Access Layer | Test with 1000+ records, measure time |
| Race conditions | Data Access Layer | Rapid clicks test, verify no data loss |
| Missing migration | Database Initialization | Fresh install test (incognito) |
| State desync | State Management | Edit + navigate + return, verify data persists |
| Performance traps | Performance Optimization | Lighthouse audit, memory profiler |
| Security mistakes | Security Review | Audit data flow, sanitization |

---

## Sources

- IndexedDB Best Practices (web.dev): https://web.dev/articles/indexeddb-best-practices
- LogRocket: Offline-first frontend apps in 2025: https://blog.logrocket.com/offline-first-frontend-apps-2025-indexeddb-sqlite/
- Dev.to: Common Mistakes in React Admin Dashboards: https://dev.to/vaibhavg/common-mistakes-in-react-admin-dashboards-and-how-to-avoid-them-1i70
- JavaScript in Plain English: 10 IndexedDB Secrets: https://javascript.plainenglish.io/10-indexeddb-secrets-i-wish-someone-told-me-when-i-started-building-pwas-598f453819f0
- RxDB: LocalStorage vs IndexedDB: https://rxdb.info/articles/localstorage-indexeddb-cookies-opfs-sqlite-wasm.html

---
*Pitfalls research for: React Admin Panel with IndexedDB*
*Researched: 2026-03-02*
