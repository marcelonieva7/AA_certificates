import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '../utils/renderWithProviders'
import { Layout } from '@/components/Layout'

// Mock react-router-dom
vi.mock('react-router-dom', () => ({
  useLocation: vi.fn(() => ({ pathname: '/' })),
  useOutlet: vi.fn(() => <div data-testid="outlet-content">Test Content</div>),
  NavLink: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string | ((props: { isActive: boolean }) => string) }) => {
    const classValue = typeof className === 'function' ? className({ isActive: false }) : className
    return <a href={to} className={classValue}>{children}</a>
  }
}))

// Mock motion components
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <div data-testid="motion-div" {...props}>{children}</div>
    ),
    aside: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <aside data-testid="motion-aside" {...props}>{children}</aside>
    ),
    p: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <p {...props}>{children}</p>
    )
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAnimation: () => ({})
}))

// Mock SetUp component
vi.mock('@/components/SetUp', () => ({
  SetUp: () => <div data-testid="setup-component" />
}))

// Mock Sidebar component
vi.mock('@/components/Sidebar', () => ({
  Sidebar: () => <aside data-testid="sidebar">Sidebar</aside>
}))

describe('Layout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('renders navigation header (MobileHeader)', async () => {
      render(<Layout />)
      
      await waitFor(() => {
        // Mobile header should be visible (visible on all screen sizes)
        expect(screen.getByText(/diversity_3/i)).toBeInTheDocument()
      })
    })

    it('renders main content area', async () => {
      render(<Layout />)
      
      await waitFor(() => {
        // Main content area with outlet
        const outletContent = screen.getByTestId('outlet-content')
        expect(outletContent).toBeInTheDocument()
        expect(outletContent).toHaveTextContent('Test Content')
      })
    })

    it('renders Sidebar component', async () => {
      render(<Layout />)
      
      await waitFor(() => {
        expect(screen.getByTestId('sidebar')).toBeInTheDocument()
      })
    })

    it('renders SetUp component', async () => {
      render(<Layout />)
      
      await waitFor(() => {
        expect(screen.getByTestId('setup-component')).toBeInTheDocument()
      })
    })
  })

  describe('structure', () => {
    it('renders with correct layout structure', async () => {
      render(<Layout />)
      
      await waitFor(() => {
        // The main container should have flex layout
        const mainElement = document.querySelector('main')
        expect(mainElement).toBeInTheDocument()
      })
    })
  })
})
