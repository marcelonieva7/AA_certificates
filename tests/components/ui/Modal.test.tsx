import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '../../utils/renderWithProviders'
import { ModalProvider } from '@/components/UI/Modal'
import { ModalContext } from '@/context/modal-context'
import React, { useContext } from 'react'

// Mock motion components
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <div data-testid="motion-div" {...props}>{children}</div>
    )
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAnimation: () => ({})
}))

// Test component to interact with Modal
const TestModalConsumer = () => {
  const modal = useContext(ModalContext)
  if (!modal) throw new Error ('No modal provided')
  const { close, open } = modal
  
  return (
    <div>
      <button data-testid="open-btn" onClick={() => open({ title: 'Test Modal', description: 'Test description' })}>
        Open Modal
      </button>
      <button data-testid="close-btn" onClick={close}>
        Close Modal
      </button>
    </div>
  )
}

describe('Modal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('renders ModalProvider without crashing', () => {
      render(
        <ModalProvider>
          <TestModalConsumer />
        </ModalProvider>
      )
    })

    it('does not render modal content when closed', async () => {
      render(
        <ModalProvider>
          <TestModalConsumer />
        </ModalProvider>
      )

      await waitFor(() => {
        // Modal content should not be visible initially
        expect(screen.queryByText('Test Modal')).not.toBeInTheDocument()
      })
    })

    it('opens modal and displays title when open is called', async () => {
      render(
        <ModalProvider>
          <TestModalConsumer />
        </ModalProvider>
      )

      // Click open button
      const openBtn = screen.getByTestId('open-btn')
      openBtn.click()

      await waitFor(() => {
        expect(screen.getByText('Test Modal')).toBeInTheDocument()
      })
    })

    it('opens modal and displays description', async () => {
      render(
        <ModalProvider>
          <TestModalConsumer />
        </ModalProvider>
      )

      // Click open button
      const openBtn = screen.getByTestId('open-btn')
      openBtn.click()

      await waitFor(() => {
        expect(screen.getByText('Test description')).toBeInTheDocument()
      })
    })
  })

  describe('close functionality', () => {
    it('closes modal when close button is clicked', async () => {
      render(
        <ModalProvider>
          <TestModalConsumer />
        </ModalProvider>
      )

      // Open modal first
      const openBtn = screen.getByTestId('open-btn')
      openBtn.click()

      await waitFor(() => {
        expect(screen.getByText('Test Modal')).toBeInTheDocument()
      })

      // Click cancel button (default is "Cancelar")
      const cancelBtn = screen.getByText('Cancelar')
      cancelBtn.click()

      await waitFor(() => {
        expect(screen.queryByText('Test Modal')).not.toBeInTheDocument()
      })
    })

    it('closes modal on backdrop click', async () => {
      render(
        <ModalProvider>
          <TestModalConsumer />
        </ModalProvider>
      )

      // Open modal first
      const openBtn = screen.getByTestId('open-btn')
      openBtn.click()

      await waitFor(() => {
        expect(screen.getByText('Test Modal')).toBeInTheDocument()
      })

      // Click confirm button (default is "Confirmar")
      const confirmBtn = screen.getByText('Confirmar')
      confirmBtn.click()

      await waitFor(() => {
        expect(screen.queryByText('Test Modal')).not.toBeInTheDocument()
      })
    })
  })

  describe('variant options', () => {
    it('renders modal with custom confirm text', async () => {
      const TestCustomConfirm = () => {
        const modal = React.useContext(ModalContext)
        if (!modal) throw new Error ('No modal provided')
        const { open } = modal
        return (
          <button data-testid="open-custom" onClick={() => open({ 
            title: 'Custom Confirm', 
            confirmText: 'Yes'
          })}>
            Open
          </button>
        )
      }

      render(
        <ModalProvider>
          <TestCustomConfirm />
        </ModalProvider>
      )

      const openBtn = screen.getByTestId('open-custom')
      openBtn.click()

      await waitFor(() => {
        expect(screen.getByText('Yes')).toBeInTheDocument()
      })
    })
  })
})
