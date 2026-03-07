---
status: diagnosed
trigger: "User reported: Multiple warnings in Toast.test.tsx: React state updates not wrapped in act(...)"
created: 2026-03-07T00:00:00.000Z
updated: 2026-03-07T00:00:00.000Z
---

## Current Focus

hypothesis: React state updates triggered by user interactions (button clicks) are not wrapped in act(...) in tests
test: Analyze test file and Toast component to identify where state updates occur outside act()
expecting: Multiple state updates identified that cause React warnings
next_action: Document root cause and recommended fix approach

## Symptoms

expected: Shared UI component tests run without React warnings
actual: Multiple warnings in Toast.test.tsx: React state updates not wrapped in act(...)
errors: React warnings about state updates not wrapped in act(...)
reproduction: Run tests/components/ui/Toast.test.tsx with Vitest
started: During UAT phase

## Eliminated

None - root cause identified directly

## Evidence

- timestamp: 2026-03-07T00:00:00.000Z
  checked: Toast.test.tsx (tests/components/ui/Toast.test.tsx)
  found: Tests import `act` from renderWithProviders (line 2) but never use it
  implication: Button clicks at lines 76, 91, 106, 121 trigger state updates without act() wrapper

- timestamp: 2026-03-07T00:00:00.000Z
  checked: Toast.tsx (src/components/UI/Toast.tsx)
  found: Multiple state updates that occur outside React's test control:
    - Line 25: `setToasts((s) => [m, ...s])` - triggered by toast.success(), toast.error(), etc.
    - Line 35: `setToasts((s) => s.filter((t) => t.id !== id))` - triggered by toast.dismiss()
    - Line 72: `window.setTimeout(() => setExiting(true), ms)` - async state update from timer
    - Line 90: `setExiting(true)` - triggered by handleClose()
  implication: Tests must wrap user interactions (button clicks) in act(...) to batch these state updates

- timestamp: 2026-03-07T00:00:00.000Z
  checked: Test interactions and flow
  found: Test flow that causes warnings:
    1. Test calls `successBtn.click()` (line 76, 91, etc.) - no act() wrapper
    2. Click calls `toast.success()` which calls `show()`
    3. show() calls `setToasts()` at line 25 in Toast.tsx - state update outside act()
    4. React detects state update not wrapped in act(...) - warning emitted
  implication: All button clicks that trigger state updates must be wrapped in act()

## Resolution

root_cause: User interactions in tests (button clicks) trigger synchronous React state updates (setToasts) that are not wrapped in act(...). React Testing Library's waitFor only batches async operations, but synchronous state updates from event handlers need explicit act(...) wrapping.

fix: Wrap all button clicks in tests with act(...) to properly batch state updates:
1. Lines 76, 91, 106, 121: Wrap `.click()` calls in `act(...)`
2. Line 163: Wrap `.click()` call in `act(...)`

verification: Not applicable (diagnose-only mode)

files_changed: []
