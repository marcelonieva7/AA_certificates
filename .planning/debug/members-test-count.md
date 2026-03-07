---
status: diagnosed
trigger: "useMembers.test.ts has 13 tests, not 25 as documented in SUMMARY.md. Tests pass but documentation is incorrect"
created: 2026-03-07T13:45:00Z
updated: 2026-03-07T13:45:00Z
---

## Current Focus

hypothesis: Documentation incorrectly lists test counts for member hooks tests
test: Count tests in all four member hooks test files
expecting: Actual counts will differ from documentation
next_action: Document discrepancy and root cause

## Symptoms

expected: Test counts in SUMMARY.md match actual test counts in test files
actual: Multiple test count discrepancies between documentation and implementation
errors: None - all tests pass, but documentation is inaccurate
reproduction: Count `it(` blocks in test files vs SUMARY.md documentation
started: Noted during UAT review (March 7, 2026)

## Evidence

- timestamp: 2026-03-07T13:45:00Z
  checked: tests/hooks/members/useMembers.test.ts
  found: 13 tests (13 `it(` blocks)
  implication: Documentation claims 25 tests but only 13 exist (12 missing)

- timestamp: 2026-03-07T13:45:00Z
  checked: tests/hooks/members/useMemberSort.test.ts
  found: 18 tests
  implication: Documentation claims 20 tests but only 18 exist (2 missing)

- timestamp: 2026-03-07T13:45:00Z
  checked: tests/hooks/members/useMembersFilters.test.ts
  found: 25 tests
  implication: Documentation claims 23 tests but 25 exist (2 extra documented incorrectly)

- timestamp: 2026-03-07T13:45:00Z
  checked: tests/hooks/members/useFilteredMembers.test.ts
  found: 26 tests
  implication: Documentation correctly claims 26 tests (accurate)

## Root Cause

Documentation in `.planning/phases/03-shared-components-hooks/03-03-SUMMARY.md` contains incorrect test counts. The discrepancy occurred during plan execution when documentation was not updated to reflect actual test counts after implementation.

**Specific discrepancies:**
1. **useMembers**: Documented 25, Actual 13 (difference: -12)
2. **useMemberSort**: Documented 20, Actual 18 (difference: -2)
3. **useMembersFilters**: Documented 23, Actual 25 (difference: +2)
4. **useFilteredMembers**: Documented 26, Actual 26 (accurate)

**Total documented**: 94 tests
**Total actual**: 82 tests

## Resolution

root_cause: Documentation error - test counts in 03-03-SUMMARY.md do not match actual implementation
fix: Update test count documentation in 03-03-SUMMARY.md to reflect actual counts
verification: Count tests with `grep -c "^\s*it(" tests/hooks/members/*.test.ts` to verify all counts match
files_changed:
  - .planning/phases/03-shared-components-hooks/03-03-SUMMARY.md (documentation fix)

## Suggested Fix

Update `.planning/phases/03-shared-components-hooks/03-03-SUMMARY.md` with correct test counts:

**Line 12:** Change "25" to "13" for useMembers
**Line 52:** Change total from "94" to "82"
**Line 64:** Change "25" to "13" in useMembers header
**Line 70:** Change "20" to "18" in useMemberSort header
**Line 77:** Change "23" to "25" in useMembersFilters header
**Line 86:** Change "25" to "18" in useMemberSort section
**Line 97:** Change "25" to "13" in table
**Line 98:** Change "20" to "18" in table
**Line 99:** Change "23" to "25" in table
**Line 101:** Change "94" to "82" total in table
**Line 105:** Change "25" to "13" in Task 1 section
**Line 106:** Change "20" to "18" in Task 2 section
**Line 107:** Change "23" to "25" in Task 3 section
**Line 116:** Change "25 tests" to "13 tests" in files table
**Line 117:** Change "20" to "18" in files table
**Line 118:** Change "23" to "25" in files table
**Line 157:** Change "94 tests" to "82 tests" in next phase section

Impact:
- Documentation-only change
- No code changes required
- All tests currently pass; test quality is not in question
