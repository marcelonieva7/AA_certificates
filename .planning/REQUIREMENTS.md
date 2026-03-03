# Requirements: Admin Panel

**Defined:** 2026-03-02
**Core Value:** A simple, offline-capable admin dashboard for managing member records and generating printable certificates and promotional materials.

## v1.0 Requirements (Validated)

Features shipped in initial release. Marked as validated in PROJECT.md.

### Performance

- [x] **PERF-01**: Member list supports pagination (25/50/100 per page)
- [x] **PERF-02**: Member list uses virtualized rendering for large datasets (1000+ records)
- [x] **PERF-03**: IndexedDB queries use proper indexes for filtering/sorting

### Data Export

- [x] **EXPT-01**: User can export member list to CSV file
- [x] **EXPT-02**: CSV export includes all visible columns and filters

### Bulk Operations

- [x] **BULK-01**: User can select multiple members via checkboxes
- [x] **BULK-02**: User can bulk delete selected members
- [x] **BULK-03**: User can bulk update member status (active/inactive)
- [x] **BULK-04**: Bulk operations show confirmation dialog before executing

### Certificate Enhancements

- [x] **CERT-01**: User can preview certificate before generating PDF
- [x] **CERT-02**: Certificate preview shows accurate layout and data
- [x] **CERT-03**: User can cancel/regenerate certificate from preview

### Member Status

- [x] **STAT-01**: Members have status field (active/inactive)
- [x] **STAT-02**: Member list displays status badges
- [x] **STAT-03**: User can filter members by status

## v1.1 Requirements

Comprehensive test suite for v1.0 features. Tests ensure code quality and prevent regressions.

### Testing Infrastructure

- [x] **TEST-01**: Vitest is configured with React Testing Library
- [x] **TEST-02**: Test scripts are added to package.json
- [x] **TEST-03**: Test utilities and mocks are set up for database operations
- [ ] **TEST-04**: Coverage thresholds are defined

### Member Component Tests

- [x] **CMPT-01**: MemberForm renders correctly and validates inputs
- [x] **CMPT-02**: MemberList displays members and handles empty state
- [x] **CMPT-03**: MembersFilter applies filters to member list
- [x] **CMPT-04**: MemberSave handles form submission success and errors
- [x] **CMPT-05**: MemberCalendar displays member birthdays/events

### Layout & UI Component Tests

- [ ] **CMPT-06**: Layout renders navigation and main content areas
- [ ] **CMPT-07**: Sidebar navigation highlights current route
- [ ] **CMPT-08**: Modal opens, closes, and renders content
- [ ] **CMPT-09**: Toast notifications display and auto-dismiss
- [ ] **CMPT-10**: Toggle switches between on/off states
- [ ] **CMPT-11**: FormError displays validation messages

### Member Hook Tests

- [ ] **HOOK-01**: useMembers fetches, adds, updates, and deletes members
- [ ] **HOOK-02**: useMemberSort sorts members by different fields
- [ ] **HOOK-03**: useMembersFilters applies filter state
- [ ] **HOOK-04**: useFilteredMembers combines sorting and filtering

### General Hook Tests

- [ ] **HOOK-05**: useThemeColor manages theme color state
- [ ] **HOOK-06**: useDB initializes and provides database connection
- [ ] **HOOK-07**: useModal manages modal open/close state
- [ ] **HOOK-08**: useToast manages toast notifications
- [ ] **HOOK-09**: useDarkMode toggles dark mode
- [ ] **HOOK-10**: useSettings manages application settings

### Integration Tests

- [ ] **INTE-01**: User can create, read, update, and delete members end-to-end
- [ ] **INTE-02**: User can filter members by name, status, and custom criteria
- [ ] **INTE-03**: User can search members by keyword
- [ ] **INTE-04**: User can generate certificate and preview PDF

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Data Enhancement

- **MIGR-01**: Migrate from raw IndexedDB to Dexie.js for better query API
- **REACT-01**: Add Dexie useLiveQuery for automatic reactivity

### Activity Tracking

- **LOG-01**: Track member creation/update/deletion events
- **LOG-02**: User can view activity log
- **LOG-03**: Activity log persists to IndexedDB

### Renewal Management

- **RENW-01**: Members have expiration date field
- **RENW-02**: System highlights expired/expiring soon members
- **RENW-03**: User can filter by renewal status

## Out of Scope

| Feature | Reason |
|---------|--------|
| User authentication | Single-user local app |
| Cloud sync | Offline-first design |
| Multi-user collaboration | Not in scope for v1 |
| Email notifications | Requires backend |
| Payment processing | Not a payment system |
| Third-party integrations | Keep simple for v1 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

### v1.0 Requirements (Completed)

| Requirement | Phase | Status |
|-------------|-------|--------|
| PERF-01 | v1.0 | Complete |
| PERF-02 | v1.0 | Complete |
| PERF-03 | v1.0 | Complete |
| EXPT-01 | v1.0 | Complete |
| EXPT-02 | v1.0 | Complete |
| BULK-01 | v1.0 | Complete |
| BULK-02 | v1.0 | Complete |
| BULK-03 | v1.0 | Complete |
| BULK-04 | v1.0 | Complete |
| CERT-01 | v1.0 | Complete |
| CERT-02 | v1.0 | Complete |
| CERT-03 | v1.0 | Complete |
| STAT-01 | v1.0 | Complete |
| STAT-02 | v1.0 | Complete |
| STAT-03 | v1.0 | Complete |

### v1.1 Requirements (Current milestone)

| Requirement | Phase | Status |
|-------------|-------|--------|
| TEST-01 | Phase 2 | Complete |
| TEST-02 | Phase 2 | Complete |
| TEST-03 | Phase 2 | Complete |
| TEST-04 | Phase 4 | Pending |
| CMPT-01 | Phase 2 | Complete |
| CMPT-02 | Phase 2 | Complete |
| CMPT-03 | Phase 2 | Complete |
| CMPT-04 | Phase 2 | Complete |
| CMPT-05 | Phase 2 | Complete |
| CMPT-06 | Phase 3 | Pending |
| CMPT-07 | Phase 3 | Pending |
| CMPT-08 | Phase 3 | Pending |
| CMPT-09 | Phase 3 | Pending |
| CMPT-10 | Phase 3 | Pending |
| CMPT-11 | Phase 3 | Pending |
| HOOK-01 | Phase 3 | Pending |
| HOOK-02 | Phase 3 | Pending |
| HOOK-03 | Phase 3 | Pending |
| HOOK-04 | Phase 3 | Pending |
| HOOK-05 | Phase 3 | Pending |
| HOOK-06 | Phase 3 | Pending |
| HOOK-07 | Phase 3 | Pending |
| HOOK-08 | Phase 3 | Pending |
| HOOK-09 | Phase 3 | Pending |
| HOOK-10 | Phase 3 | Pending |
| INTE-01 | Phase 4 | Pending |
| INTE-02 | Phase 4 | Pending |
| INTE-03 | Phase 4 | Pending |
| INTE-04 | Phase 4 | Pending |

**Coverage:**
- v1.0 requirements: 15 total (all Complete)
- v1.1 requirements: 29 total
- Mapped to phases: 29 ✓
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-02*
*Last updated: 2026-03-03 after v1.1 milestone planning*
