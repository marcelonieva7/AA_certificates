import { vi } from 'vitest'

export function useToast() {
  return {
    success: vi.fn(),
    error: vi.fn(),
    toast: vi.fn()
  }
}
