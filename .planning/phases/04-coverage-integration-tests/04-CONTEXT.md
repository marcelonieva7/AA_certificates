# Phase 4: Coverage & Integration Tests - Context

**Gathered:** 2026-03-08
**Status:** Ready for planning
**Source:** /gsd-discuss-phase (user decisions)

<domain>
## Phase Boundary

Validate test coverage thresholds and create integration tests for critical user workflows.

**Scope:**
- Define and enforce code coverage thresholds
- Create integration tests using Vitest + MSW
- Test member CRUD, filtering, and search workflows
- Skip certificate/PDF testing (not in scope for this phase)

</domain>

<decisions>
## Implementation Decisions

### Coverage Strategy
- **Threshold:** 80% — Industry standard, balances thoroughness with maintainability
- **Enforcement:** Vitest coverage configured with v8 provider
- **Files in scope:** All source files in src/ directory

### Integration Testing Approach
- **Framework:** Vitest + MSW (MSW = Mock Service Worker for API mocking)
- **Rationale:** Same test runner as unit tests (simpler), faster than Playwright, sufficient for this app's needs

### End-to-End Workflows
- **INTE-01:** Member CRUD — Create, read, update, delete members
- **INTE-02:** Filtering — Filter members by name, status, criteria
- **INTE-03:** Search — Search members by keyword
- **Skipped:** INTE-04 (Certificate + PDF preview) — Not in scope for Phase 4

### Certificate Testing
- **Decision:** No testing for certificate generation in this phase
- **Rationale:** Lower priority, can be addressed in future release

### Claude's Discretion
- Specific integration test file locations (tests/integration/ vs inline)
- MSW handler setup patterns
- Test data fixtures approach
</decisions>

<specifics>
## Specific Ideas

- Coverage report: `npm run test -- --coverage`
- Coverage threshold configured in `vite.config.ts` or `vitest.config.ts`
- MSW handlers go in `tests/mocks/handlers/`
- Integration tests in `tests/integration/`
- Use existing database mock patterns from Phase 2-3
</specifics>

<deferred>
## Deferred Ideas

- Certificate generation and PDF preview testing (INTE-04) — Not in scope
- Playwright for browser E2E testing — Not needed with Vitest + MSW approach
- 90% coverage goal — Could increase in future if 80% proves too lenient

</deferred>

---

*Phase: 04-coverage-integration-tests*
*Context gathered: 2026-03-08 via /gsd-discuss-phase*