---
phase: 01-architecture-refactoring
plan: 04
subsystem: members
tags: [sorting, bug-fix, gap-closure]
dependency_graph:
  requires:
    - src/hooks/members/useMembersFilters.ts
    - src/hooks/members/useMemberSort.tsx
  provides:
    - onSortChange prop on MemberList
    - Connected sorting to filter state
  affects:
    - src/pages/Members.tsx
tech_stack:
  added: []
  patterns:
    - Callback prop pattern for parent-child communication
    - Gap closure - connecting disconnected components
key_files:
  created: []
  modified:
    - src/components/members/MemberList.tsx
    - src/pages/Members.tsx
decisions: []
---

# Phase 01 Plan 04: Fix Sorting Gap Closure Summary

## One-Liner

Fixed sorting functionality by connecting MemberList onSortChange callback to filtersActions.setSortConfig.

## Objective

Fix the sorting functionality gap - clicking column headers doesn't actually sort the member list. Connect the useMemberSort hook's handleSort to the filter state so sorting actually works.

## Problem

The useMemberSort hook only manages UI state (sort icons), but doesn't communicate with filters.sortConfig in parent. The handleSort function updates local hook state but never updates filters.sortConfig that useFilteredMembers uses to actually sort data.

## Solution

1. Added `onSortChange` optional prop to MemberList component
2. Wrapped useMemberSort's handleSort to also call onSortChange callback
3. Connected MemberList to filtersActions.setSortConfig in Members.tsx

## Tasks Completed

| Task | Name | Commit | Status |
|------|------|--------|--------|
| 1 | Add onSortChange prop to MemberList | c882263 | Complete |
| 2 | Connect MemberList to filtersActions | 8f4d4f5 | Complete |
| 3 | Verify sorting works correctly | - | Approved |

## Verification

- Sorting by name works: Click "Miembro" header → list sorts alphabetically
- Sorting by date works: Click "Fecha Sobriedad" header → list sorts by date  
- Sort direction indicator shows correct arrow icon
- Clicking same column toggles between asc/desc

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check

- [x] Task 1 commit exists: c882263
- [x] Task 2 commit exists: 8f4d4f5
- [x] MemberList.tsx modified with onSortChange
- [x] Members.tsx connected to filtersActions.setSortConfig

## Self-Check: PASSED
