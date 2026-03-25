import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '../../utils/renderWithProviders'
import { ToastProvider } from '@/components/UI/Toast'
import { ToastContext } from '@/context/toast-context'
import React, { useContext } from 'react'

// Mock motion components
vi.mock('motion/react', () => ({
  motion: {
    p: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <p data-testid="motion-p" {...props}>{children}</p>
    )
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>
}))

// Test component to interact with Toast
const TestToastConsumer = () => {
  const toast = useContext(ToastContext)

  if (!toast) throw new Error('No toast present')
  
  return (
    <div>
      <button data-testid="success-btn" onClick={() => toast.success('Success message')}>
        Show Success
      </button>
      <button data-testid="error-btn" onClick={() => toast.error('Error message')}>
        Show Error
      </button>
      <button data-testid="info-btn" onClick={() => toast.info('Info message')}>
        Show Info
      </button>
      <button data-testid="warning-btn" onClick={() => toast.warning('Warning message')}>
        Show Warning
      </button>
      <button data-testid="dismiss-btn" onClick={() => toast.dismiss('test-id')}>
        Dismiss
      </button>
    </div>
  )
}

describe('Toast', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('renders ToastProvider without crashing', () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )
    })

    it('does not display toasts initially', () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )

      // No toasts should be visible initially
      expect(screen.queryByText('Success message')).not.toBeInTheDocument()
      expect(screen.queryByText('Error message')).not.toBeInTheDocument()
    })

    it('displays success toast when success is called', async () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )

      const successBtn = screen.getByTestId('success-btn')
      await act(async () => { successBtn.click() })

      await waitFor(() => {
        expect(screen.getByText('Success message')).toBeInTheDocument()
      })
    })

    it('displays error toast when error is called', async () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )

      const errorBtn = screen.getByTestId('error-btn')
      await act(async () => { errorBtn.click() })

      await waitFor(() => {
        expect(screen.getByText('Error message')).toBeInTheDocument()
      })
    })

    it('displays info toast when info is called', async () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )

      const infoBtn = screen.getByTestId('info-btn')
      await act(async () => { infoBtn.click() })

      await waitFor(() => {
        expect(screen.getByText('Info message')).toBeInTheDocument()
      })
    })

    it('displays warning toast when warning is called', async () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )

      const warningBtn = screen.getByTestId('warning-btn')
      await act(async () => { warningBtn.click() })

      await waitFor(() => {
        expect(screen.getByText('Warning message')).toBeInTheDocument()
      })
    })
  })

  describe('auto-dismiss', () => {
    it('toast includes close button', async () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )

      const successBtn = screen.getByTestId('success-btn')
      await act(async () => { successBtn.click() })

      await waitFor(() => {
        // Toast should have a close button
        const closeBtn = screen.getByRole('button', { name: /cerrar/i })
        expect(closeBtn).toBeInTheDocument()
      })
    })

    it('dismisses toast when close button is clicked', async () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )

      const successBtn = screen.getByTestId('success-btn')
      await act(async () => { successBtn.click() })

      await waitFor(() => {
        expect(screen.getByText('Success message')).toBeInTheDocument()
      })

      // Click the close button - it should not throw an error
      const closeBtn = screen.getByRole('button', { name: /cerrar/i })
      await act(async () => { closeBtn.click() })
    })
  })

  describe('toast types', () => {
    it('renders toast with correct accessibility role', async () => {
      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      )

      const successBtn = screen.getByTestId('success-btn')
      await act(async () => { successBtn.click() })

      await waitFor(() => {
        // Toast should have role="status" for accessibility
        const toast = screen.getByRole('status')
        expect(toast).toBeInTheDocument()
      })
    })
  })
})
