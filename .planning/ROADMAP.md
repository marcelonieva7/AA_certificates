# Roadmap: Admin Panel

**Created:** 2026-03-02
**Depth:** Standard
**Total Phases:** 2

## Phases

- [ ] **Phase 1: Performance Foundation** - Pagination, virtualization, and IndexedDB optimization
- [ ] **Phase 2: V1 Feature Completion** - Export, bulk ops, certificate preview, and member status

## Phase Details

### Phase 1: Performance Foundation

**Goal:** Member list handles 1000+ records without performance degradation

**Depends on:** Nothing (first phase)

**Requirements:** PERF-01, PERF-02, PERF-03

**Success Criteria** (what must be TRUE):

1. User can select page size (25/50/100) and navigate through paginated member list
2. Member list renders smoothly with 1000+ records using virtualized scrolling
3. Filtering and sorting queries complete in under 200ms using IndexedDB indexes

**Plans:** TBD

---

### Phase 2: V1 Feature Completion

**Goal:** Complete the feature set for v1 release with export, bulk operations, certificate preview, and member status

**Depends on:** Phase 1

**Requirements:** EXPT-01, EXPT-02, BULK-01, BULK-02, BULK-03, BULK-04, CERT-01, CERT-02, CERT-03, STAT-01, STAT-02, STAT-03

**Success Criteria** (what must be TRUE):

1. User can export filtered member list to CSV with all visible columns
2. User can select multiple members via checkboxes and perform bulk delete or status update with confirmation
3. User can preview certificate before generating PDF with accurate layout and data
4. User can cancel or regenerate certificate from preview screen
5. Member list displays status badges (active/inactive) and user can filter by status

**Plans:** TBD

---

## Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Performance Foundation | 0/1 | Not started | - |
| 2. V1 Feature Completion | 0/1 | Not started | - |

---

## Coverage

**v1 Requirements:** 15 mapped to 2 phases

| Phase | Requirements |
|-------|--------------|
| 1 | PERF-01, PERF-02, PERF-03 |
| 2 | EXPT-01, EXPT-02, BULK-01, BULK-02, BULK-03, BULK-04, CERT-01, CERT-02, CERT-03, STAT-01, STAT-02, STAT-03 |

**Unmapped:** 0 ✓

---

*Last updated: 2026-03-02*
