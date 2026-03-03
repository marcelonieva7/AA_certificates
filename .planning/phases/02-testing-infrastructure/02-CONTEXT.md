# Phase 2: Testing Infrastructure & Member Components - Context

**Gathered:** 2026-03-03
**Status:** Ready for planning
**Source:** /gsd-discuss-phase 2

## Phase Boundary

Set up Vitest testing framework with React Testing Library and create comprehensive tests for member management components (MemberForm, MemberList, MembersFilter, MemberSave, MemberCalendar). Establish testing infrastructure including mock database layer and test utilities.

## Implementation Decisions

### Test File Organization
- **Locked:** Test files placed in separate `tests/` directory at project root (not co-located with source files)
- **Structure:**
  ```
  tests/
  ├── setup.ts              # Test setup (fake-indexeddb, RTL)
  ├── utils/
  │   ├── renderWithProviders.tsx
  │   └── mockMembers.ts
  └── components/
      └── members/
          ├── MemberForm.test.tsx
          ├── MemberSave.test.tsx
          ├── MemberList.test.tsx
          ├── MembersFilter.test.tsx
          └── MemberCalendar.test.tsx
  ```

### Database Mocking Strategy
- **Locked:** Use `fake-indexeddb` library for realistic IndexedDB behavior in tests
- Provides real IndexedDB API in memory for reliable testing
- Handles complex queries and transactions properly

### Plan Organization
- **Locked:** Create 4 focused plans (balanced chunking, not too small or too large)
- Plan structure:
  1. Testing Infrastructure Setup
  2. Member Save Flow tests
  3. Member List & Filtering tests
  4. Member Calendar test

### Hook Testing Scope
- **Locked:** Defer hook tests to Phase 3 (do NOT test useMembers, useMemberSort, etc. in Phase 2)
- Mock hooks in component tests using vi.mock() or manual mocks
- Phase 3 will focus on dedicated hook tests for member and general hooks

### Package Manager
- **Locked:** Use `pnpm` instead of `npm` for all package operations
- Installation: `pnpm add -D vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom fake-indexeddb`
- Test commands: `pnpm test`, `pnpm run test:ui`, `pnpm run test:coverage`

### Test Script Requirements
- `test`: Run all tests with Vitest
- `test:ui`: Run Vitest UI for interactive testing
- `test:coverage`: Generate coverage report (but no threshold enforcement until Phase 4)

## Claude's Discretion

### Test File Structure Details
- Organization of utilities within `tests/utils/` directory
- Specific helper functions needed (e.g., renderWithProviders, mockMemberData)
- Mock file organization (e.g., `src/hooks/__mocks__/`)

### Mocking Implementation
- How to create mock implementations for member hooks
- Strategy for hook mocking in component tests (vi.mocked() vs custom mocks)
- How to initialize fake-indexeddb for each test file

### Test Coverage Within Phase
- What assertions to include for each component test
- Edge cases to test (empty states, loading states, error states)
- How much integration vs unit testing to include

### Configuration Details
- Vitest configuration specifics (test environment, moduleNameMapper, etc.)
- jsdom environment setup
- Any additional test globals or setup scripts needed

## Specific Ideas

- Component tests should validate rendering, user interactions, and edge cases (per Phase 2 success criteria)
- Test utilities should support easy component rendering with mocked providers (theme, router, etc.)
- Mock members data should be reusable across test files
- Consider test organization that allows adding more components in Phase 3 (shared UI, hooks)

## Deferred Ideas

- None — Phase 2 scope is well-defined (testing infrastructure + member components only)

---

*Phase: 02-testing-infrastructure*
*Context gathered: 2026-03-03*
