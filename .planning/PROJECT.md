# Admin Panel

## What This Is

A web-based admin panel for managing organization members, generating certificates, and creating flyers. Built as a React SPA with IndexedDB for local data persistence.

## Core Value

A simple, offline-capable admin dashboard for managing member records and generating printable certificates and promotional materials.

## Requirements

### Validated

- ✓ Member CRUD operations (create, read, update, delete) — existing
- ✓ Member list with filtering and search — existing
- ✓ Member form validation — existing
- ✓ Certificate generation (PDF) — existing
- ✓ Template management — existing
- ✓ Settings management — existing
- ✓ Dark mode support — existing

### Active

(None yet — user to define)

### Out of Scope

- User authentication (single-user local app)
- Cloud sync/data export
- Multi-user collaboration

## Context

- **Tech Stack:** React 19, React Router 7, IndexedDB, Tailwind CSS 4, Motion, jsPDF
- **Pattern:** Repository pattern with custom hooks
- **Storage:** Local browser IndexedDB (no backend)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| IndexedDB over server | Offline-first, no backend needed | — Pending |

---
*Last updated: 2026-03-02 after initialization*
