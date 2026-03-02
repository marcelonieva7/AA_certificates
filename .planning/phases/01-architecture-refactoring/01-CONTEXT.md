# Phase 1: Architecture Refactoring - Context

**Gathered:** 2026-03-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Restructure React components with compound patterns, improve reusability, and establish clear component boundaries. This is a refactoring phase - no new features, just better architecture.

</domain>

<decisions>
## Implementation Decisions

### MemberList Refactor
- Compound component pattern: MemberList.Table, MemberList.Row, MemberList.Cell, MemberList.Actions
- Nested component API for clean composition
- Single MemberList file with sub-components exported

### Hook Extraction
- Separated hooks: useMembers (CRUD), useMemberFilters (filtering), useMemberSort (sorting)
- Each hook has single responsibility
- Hooks can compose together for complex functionality

### Cross-page Patterns
- UI-only consistency: Each page defines its own structure
- Consistent UI components (Button, Card, Input) across all pages
- Shared UI primitives, not shared page structure

### Out of Scope
- Performance optimization (pagination, virtualization) - separate phase
- IndexedDB changes - separate phase

</decisions>

<code_context>
## Existing Code Insights

### Current Structure
- MemberList.tsx: 300+ lines, all rendering logic in one file
- useMembers.ts, useFilteredMembers.ts, useMembersFilters.ts: Multiple hooks with overlapping concerns
- Members page imports from components/members/
- No compound patterns currently

### Reusable Assets
- Motion/react for animations (keep)
- Tailwind CSS (keep)
- Existing UI components in src/components/UI/

### Integration Points
- MembersPage.tsx uses MemberList, useMembers, useFilteredMembers
- Repository layer in src/db/repository/members.ts

</code_context>

<specifics>
## Specific Ideas

- "I want to refactor from root" - restructure at component level
- Each component should have single, clear responsibility
- Don't have all in one component

</specifics>

<deferred>
## Deferred Ideas

- Performance optimization (pagination, virtualization) - future phase
- IndexedDB query optimization - future phase

</deferred>

---

*Phase: 01-architecture-refactoring*
*Context gathered: 2026-03-02*
