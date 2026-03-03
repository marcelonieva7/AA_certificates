# Roadmap: Admin Panel

**Created:** 2002-03-02
**Depth:** Standard
**Total Phases:** 2

## Phases

- [x] **Phase 1: Architecture Refactoring** - Restructure components, introduce compound patterns, improve reusability (in progress - gap closure)

## Phase Details

### Phase 1: Architecture Refactoring

**Goal:** Restructure React components with compound patterns, improve reusability, and establish clear component boundaries

**Depends on:** Nothing (first phase)

**Success Criteria** (what must be TRUE):

1. Components follow compound pattern where applicable (e.g., MemberList.Table, MemberList.Row)
2. Each component has single, clear responsibility
3. Reusable hooks extracted for state/logic (useMembers, useFilters)
4. Clear separation between presentational and container components

**Plans:** 4/4 plans (3 completed + 1 gap closure)

Plans:
- [x] 01-01-PLAN.md — Extract sorting logic into useMemberSort hook
- [x] 01-02-PLAN.md — Refactor MemberList to compound component pattern
- [x] 01-03-PLAN.md — Rename useMember to useMembers for consistency
- [x] 01-04-PLAN.md — Fix sorting by connecting MemberList to filter state (gap closure)

---
