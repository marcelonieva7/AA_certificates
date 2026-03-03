import React from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { renderHook } from '@testing-library/react'

const AllProviders = ({ children }: { children: React.ReactNode }) => {
  return React.createElement(React.Fragment, null, children)
}

export function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: AllProviders, ...options })
}

export function renderHookWithProviders<T>(hook: () => T) {
  return renderHook(hook, { wrapper: AllProviders })
}

export * from '@testing-library/react'
export { default as userEvent } from '@testing-library/user-event'
