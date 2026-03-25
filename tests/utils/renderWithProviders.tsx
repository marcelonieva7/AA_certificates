/* eslint-disable react-refresh/only-export-components */
import { render as rtlRender, type RenderOptions } from '@testing-library/react'
import { renderHook as rtlRenderHook } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'

const AllProviders = ({ children }: { children: ReactNode }) => children

export function renderWithProviders(ui: ReactElement, options?: RenderOptions) {
  return rtlRender(ui, { wrapper: AllProviders, ...options })
}

export function renderHookWithProviders<T>(hook: () => T) {
  return rtlRenderHook(hook, { wrapper: AllProviders })
}
