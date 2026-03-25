import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '../../utils/renderWithProviders'
import { FormError } from '@/components/UI/FormError'
import React from 'react'
import type { FieldError } from 'react-hook-form'

// Mock motion components
vi.mock('motion/react', () => ({
  motion: {
    p: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <p data-testid="motion-p" {...props}>{children}</p>
    )
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>
}))

describe('FormError', () => {
  describe('rendering', () => {
    it('renders without error when no fieldError', () => {
      render(<FormError fieldError={undefined} />)
    })

    it('renders without error when fieldError is undefined', () => {
      render(<FormError fieldError={undefined} />)
    })

    it('does not display error message when fieldError is undefined', () => {
      render(<FormError fieldError={undefined} />)
      
      // Should not have any error message elements
      const errorElements = screen.queryAllByRole('alert')
      expect(errorElements.length).toBe(0)
    })

    it('does not display error message when fieldError is undefined', () => {
      render(<FormError fieldError={undefined} />)
      
      const errorElements = screen.queryAllByRole('alert')
      expect(errorElements.length).toBe(0)
    })
  })

  describe('displays error message', () => {
    it('displays error message when fieldError has message', async () => {
      const fieldError: FieldError = {
        type: 'required',
        message: 'This field is required',
        ref: {} as HTMLInputElement
      }
      
      render(<FormError fieldError={fieldError} />)
      
      await waitFor(() => {
        expect(screen.getByText('This field is required')).toBeInTheDocument()
      })
    })

    it('displays validation error message', async () => {
      const fieldError: FieldError = {
        type: 'minLength',
        message: 'Password must be at least 8 characters',
        ref: {} as HTMLInputElement
      }
      
      render(<FormError fieldError={fieldError} />)
      
      await waitFor(() => {
        expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument()
      })
    })

    it('displays custom error message', async () => {
      const fieldError: FieldError = {
        type: 'custom',
        message: 'Invalid email address',
        ref: {} as HTMLInputElement
      }
      
      render(<FormError fieldError={fieldError} />)
      
      await waitFor(() => {
        expect(screen.getByText('Invalid email address')).toBeInTheDocument()
      })
    })

    it('handles empty string message', async () => {
      const fieldError: FieldError = {
        type: 'required',
        message: '',
        ref: {} as HTMLInputElement
      }
      
      render(<FormError fieldError={fieldError} />)
      
      // Empty message should not render an error element with content
      // The AnimatePresence may still render but with no visible text
      const errorParagraph = document.querySelector('.form-error')
      // Should exist but be empty
      expect(errorParagraph).toBeInTheDocument()
    })
  })

  describe('error types', () => {
    it('handles required type error', async () => {
      const fieldError: FieldError = {
        type: 'required',
        message: 'This field is required',
        ref: {} as HTMLInputElement
      }
      
      render(<FormError fieldError={fieldError} />)
      
      await waitFor(() => {
        expect(screen.getByText('This field is required')).toBeInTheDocument()
      })
    })

    it('handles pattern type error', async () => {
      const fieldError: FieldError = {
        type: 'pattern',
        message: 'Invalid format',
        ref: {} as HTMLInputElement
      }
      
      render(<FormError fieldError={fieldError} />)
      
      await waitFor(() => {
        expect(screen.getByText('Invalid format')).toBeInTheDocument()
      })
    })
  })

  describe('updates when error changes', () => {
    it('updates message when fieldError changes', async () => {
      const { rerender } = render(<FormError fieldError={undefined} />)
      
      const fieldError1: FieldError = {
        type: 'required',
        message: 'First error',
        ref: {} as HTMLInputElement
      }
      
      rerender(<FormError fieldError={fieldError1} />)
      
      await waitFor(() => {
        expect(screen.getByText('First error')).toBeInTheDocument()
      })
      
      const fieldError2: FieldError = {
        type: 'pattern',
        message: 'Second error',
        ref: {} as HTMLInputElement
      }
      
      rerender(<FormError fieldError={fieldError2} />)
      
      await waitFor(() => {
        expect(screen.getByText('Second error')).toBeInTheDocument()
      })
    })
  })
})
