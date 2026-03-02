# Stack Research

**Domain:** React Admin Panel with Local Storage (IndexedDB)
**Researched:** 2026-03-02
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Dexie.js | 4.3.x | IndexedDB wrapper | Industry standard for browser database. Provides promise-based API, TypeScript support, powerful queries, and migrations. Solves raw IndexedDB's complexity issues. |
| dexie-react-hooks | 4.2.x | React integration | Official hooks for Dexie. Provides `useLiveQuery` for reactive data binding - essential for admin panels. |
| Zustand | 5.0.x | Client state management | Minimal boilerplate (1.1kb), selector-based subscriptions prevent unnecessary re-renders. Perfect for UI state (sidebar, modals, theme). |
| TanStack Query | 5.90.x | Server/client state | Excellent for future cloud sync. Provides caching, background refetch, optimistic updates. Works well with IndexedDB. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| idb | 8.0.x | Lightweight IndexedDB wrapper | Alternative to Dexie when you need minimal bundle |
| localForage | 1.12.x | Simple key-value storage | For settings/preferences only, not complex queries |
| Jotai | 2.18.x | Atomic state | When you need fine-grained reactivity with derived atoms |
| uuid | 11.x | ID generation | For generating unique IDs before IndexedDB insertion |
| crypto-js | 4.2.x | Client-side encryption | If storing sensitive data in IndexedDB |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| vite-plugin-pwa | PWA support | For offline-capable admin panel |
| workbox | Service worker caching | Cache app shell for instant load |

## Installation

```bash
# Core - IndexedDB wrapper
pnpm add dexie dexie-react-hooks

# State management
pnpm add zustand @tanstack/react-query

# Utilities
pnpm add uuid

# Optional - if sync needed later
pnpm add rxdb
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|------------------------|
| Dexie.js | idb | Need smaller bundle (idb is ~2kb vs Dexie's ~50kb) |
| Dexie.js | localForage | Only for simple key-value (settings, tokens) |
| Dexie.js | RxDB | When you need real-time sync with backend later |
| Zustand | Jotai | When atomic/fine-grained state is priority |
| Zustand | Redux Toolkit | When team already experienced with Redux |
| TanStack Query | SWR | Smaller community, less features |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Raw IndexedDB API | Verbose, error-prone, poor TypeScript support | Dexie.js |
| localForage for complex data | No queries, no indexes, limited to key-value | Dexie.js |
| Recoil | Unmaintained (Meta project, no 1.0 release) | Zustand or Jotai |
| Redux alone (without RTK) | Excessive boilerplate for admin panels | Zustand |
| localStorage for data | 5MB limit, synchronous blocking, no queries | IndexedDB via Dexie |

## Stack Patterns by Variant

**If you need offline-first with no sync:**
- Dexie.js + Zustand
- Simple, no backend dependency

**If you may add cloud sync later:**
- Dexie.js + TanStack Query
- TanStack Query can wrap IndexedDB like it wraps APIs

**If you need real-time features:**
- RxDB instead of Dexie
- Built-in sync protocols, observables

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| dexie@4.3.x | React 18+, React 19 | Works with all modern React |
| dexie-react-hooks@4.2.x | Dexie 3.x+ | Required for useLiveQuery |
| zustand@5.0.x | React 18+, React 19 | Vanilla, no React version issues |
| @tanstack/react-query@5.x | React 18+, React 19 | v5 is current major |

## Sources

- Dexie.js Official Docs (https://dexie.org/docs/) — HIGH confidence
- Zustand GitHub (https://github.com/pmndrs/zustand) — HIGH confidence
- npm registry versions (verified 2026-03-02) — HIGH confidence
- Multiple 2025 blog posts on React + IndexedDB patterns — MEDIUM confidence
- Stack Overflow / Reddit discussions on state management 2025 — MEDIUM confidence

---

*Stack research for: React Admin Panel with IndexedDB*
*Researched: 2026-03-02*
