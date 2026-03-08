# Roadmap: Admin Panel

**Created:** 2026-03-02
**Updated:** 2026-03-03
**Depth:** Standard
**Total Phases:** 4

## Phases

- [x] **Phase 1: Architecture Refactoring** - Restructure components, introduce compound patterns, improve reusability (VERIFIED)
- [x] **Phase 2: Testing Infrastructure & Member Components** - Set up Vitest, test member management components (VERIFIED)
- [-] **Phase 3: Shared Components & Hooks** - Test layout, UI components, and shared hooks (IN PROGRESS)
- [ ] **Phase 4: Coverage & Integration Tests** - Validate coverage thresholds and end-to-end user flows

## Phase Details

### Phase 1: Architecture Refactoring (COMPLETED)

**Goal:** Restructure React components with compound patterns, improve reusability, and establish clear component boundaries

**Depends on:** Nothing (first phase)

**Requirements:** PERF-01, PERF-02, PERF-03, EXPT-01, EXPT-02, BULK-01, BULK-02, BULK-03, BULK-04, CERT-01, CERT-02, CERT-03, STAT-01, STAT-02, STAT-03

**Success Criteria** (what must be TRUE):

1. Components follow compound pattern where applicable (e.g., MemberList.Table, MemberList.Row)
2. Each component has single, clear responsibility
3. Reusable hooks extracted for state/logic (useMembers, useFilters)
4. Clear separation between presentational and container components

**Plans:** 4/4 Complete

Plans:
- [x] 01-01-PLAN.md — Extract sorting logic into useMemberSort hook
- [x] 01-02-PLAN.md — Refactor MemberList to compound component pattern
- [x] 01-03-PLAN.md — Rename useMember to useMembers for consistency
- [x] 01-04-PLAN.md — Fix sorting by connecting MemberList to filter state (gap closure)

---

### Phase 2: Testing Infrastructure & Member Components (VERIFIED)

**Goal:** Set up Vitest testing framework with React Testing Library and create comprehensive tests for member management components

**Depends on:** Phase 1

**Requirements:** TEST-01, TEST-02, TEST-03, CMPT-01, CMPT-02, CMPT-03, CMPT-04, CMPT-05

**Success Criteria** (what must be TRUE):

1. User can run `pnpm test` and all tests pass successfully ✓
2. Test infrastructure includes configured Vitest, React Testing Library, and database mocks ✓
3. All member-related components have passing unit tests (MemberForm, MemberList, etc.) ✓
4. Tests validate component rendering, user interactions, and edge cases ✓

**Plans:** 4/4 Complete (Verified)

Plans:
- [x] 02-01-PLAN.md — Set up Vitest, React Testing Library, and test utilities
- [x] 02-02-PLAN.md — Test MemberForm and MemberSave components
- [x] 02-03-PLAN.md — Test MemberList and MembersFilter components
- [x] 02-04-PLAN.md — Test MemberCalendar component

**Verification:** 4/4 success criteria verified, no gaps found

---

### Phase 3: Shared Components & Hooks

**Goal:** Test shared UI components (layout, modals, toasts) and application-wide hooks (theme, database, settings)

**Depends on:** Phase 2

**Requirements:** CMPT-06, CMPT-07, CMPT-08, CMPT-09, CMPT-10, CMPT-11, HOOK-01, HOOK-02, HOOK-03, HOOK-04, HOOK-05, HOOK-06, HOOK-07, HOOK-08, HOOK-09, HOOK-10

**Success Criteria** (what must be TRUE):

1. All shared UI components (Layout, Modal, Toast, Toggle) have passing tests
2. Member hooks (useMembers, useMemberSort, useFilteredMembers) validate all operations
3. General hooks (useDB, useThemeColor, useModal, useToast, useDarkMode, useSettings) have passing tests
4. Hook tests cover state mutations, side effects, and error handling

**Plans:** 5/6 Complete (4 original plans + 2 gap closure plans)

Plans:
- [x] 03-01-PLAN.md — Test Layout and Sidebar components (COMPLETED)
- [x] 03-02-PLAN.md — Test Modal, Toast, Toggle, FormError components (COMPLETED)
- [x] 03-03-PLAN.md — Test member hooks (useMembers, useMemberSort, useMembersFilters, useFilteredMembers) (COMPLETED)
- [x] 03-04-PLAN.md — Test general hooks (useThemeColor, useDB, useModal, useToast, useDarkMode, useSettings) (COMPLETED)
- [ ] 03-05-PLAN.md — Fix React warnings in Toast.test.tsx (GAP CLOSURE)
- [ ] 03-06-PLAN.md — Correct test counts in 03-03-SUMMARY.md (GAP CLOSURE)

---

### Phase 4: Coverage & Integration Tests

**Goal:** Validate test coverage thresholds and create integration tests for critical user workflows

**Depends on:** Phase 3

**Requirements:** TEST-04, INTE-01, INTE-02, INTE-03 (INTE-04 deferred)

**Success Criteria** (what must be TRUE):

1. Code coverage exceeds 80% threshold across all modules
2. Integration tests validate member CRUD end-to-end workflow
3. Integration tests validate filtering and search functionality

**Context:** Captured via /gsd-discuss-phase — 80% threshold, Vitest + MSW, skip INTE-04

**Plans:** 4/4 Complete

Plans:
- [x] 04-01-PLAN.md — Configure 80% coverage threshold in vitest
- [x] 04-02-PLAN.md — Set up MSW for integration testing
- [x] 04-03-PLAN.md — Create member CRUD integration tests
- [x] 04-04-PLAN.md — Create filtering and search integration tests

---

## Progress Table

| Phase | Plans Complete | Verification | Status | Completed |
|-------|----------------|--------------|--------|-----------|
| 1. Architecture Refactoring | 4/4 | 4/4 | VERIFIED | 2026-03-03 |
| 2. Testing Infrastructure & Member Components | 4/4 | 4/4 | VERIFIED | 2026-03-04 |
| 3. Shared Components & Hooks | 4/6 | 0/2 | Gap Closure | - |
| 4. Coverage & Integration Tests | 4/4 | 0/0 | Planning | - |
