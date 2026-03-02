# Requirements: Admin Panel

**Defined:** 2026-03-02
**Core Value:** A simple, offline-capable admin dashboard for managing member records and generating printable certificates and promotional materials.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Performance

- [ ] **PERF-01**: Member list supports pagination (25/50/100 per page)
- [ ] **PERF-02**: Member list uses virtualized rendering for large datasets (1000+ records)
- [ ] **PERF-03**: IndexedDB queries use proper indexes for filtering/sorting

### Data Export

- [ ] **EXPT-01**: User can export member list to CSV file
- [ ] **EXPT-02**: CSV export includes all visible columns and filters

### Bulk Operations

- [ ] **BULK-01**: User can select multiple members via checkboxes
- [ ] **BULK-02**: User can bulk delete selected members
- [ ] **BULK-03**: User can bulk update member status (active/inactive)
- [ ] **BULK-04**: Bulk operations show confirmation dialog before executing

### Certificate Enhancements

- [ ] **CERT-01**: User can preview certificate before generating PDF
- [ ] **CERT-02**: Certificate preview shows accurate layout and data
- [ ] **CERT-03**: User can cancel/regenerate certificate from preview

### Member Status

- [ ] **STAT-01**: Members have status field (active/inactive)
- [ ] **STAT-02**: Member list displays status badges
- [ ] **STAT-03**: User can filter members by status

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

| Requirement | Phase | Status |
|-------------|-------|--------|
| PERF-01 | Phase 1 | Pending |
| PERF-02 | Phase 1 | Pending |
| PERF-03 | Phase 1 | Pending |
| EXPT-01 | Phase 2 | Pending |
| EXPT-02 | Phase 2 | Pending |
| BULK-01 | Phase 2 | Pending |
| BULK-02 | Phase 2 | Pending |
| BULK-03 | Phase 2 | Pending |
| BULK-04 | Phase 2 | Pending |
| CERT-01 | Phase 2 | Pending |
| CERT-02 | Phase 2 | Pending |
| CERT-03 | Phase 2 | Pending |
| STAT-01 | Phase 2 | Pending |
| STAT-02 | Phase 2 | Pending |
| STAT-03 | Phase 2 | Pending |

**Coverage:**
- v1 requirements: 15 total
- Mapped to phases: 15
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-02*
*Last updated: 2026-03-02 after initial definition*
