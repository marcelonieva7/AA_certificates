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

- [ ] Comprehensive test suite with Vitest (unit + integration)

### Out of Scope

- User authentication (single-user local app)
- Cloud sync/data export
- Multi-user collaboration

## Context

- **Tech Stack:** React 19, React Router 7, IndexedDB, Tailwind CSS 4, Motion, jsPDF
- **Pattern:** Repository pattern with custom hooks
- **Storage:** Local browser IndexedDB (no backend)
- **Package Manager:** pnpm

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| IndexedDB over server | Offline-first, no backend needed | — Pending |
| pnpm over npm/yarn | More efficient disk space usage and faster installations | — Pending |
---

## Current Milestone: v1.1 Testing

**Goal:** Create comprehensive unit and integration tests for the existing admin panel using Vitest

**Target features:**
- Unit tests for components
- Unit tests for hooks
- Unit tests for utilities
- Integration tests for key user flows

---

*Last updated: 2026-03-03 after starting v1.1 milestone*
