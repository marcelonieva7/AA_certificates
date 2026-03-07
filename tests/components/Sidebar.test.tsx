import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '../utils/renderWithProviders'
import { Sidebar } from '@/components/Sidebar'

// Mock useLocation - we'll configure it per test
const mockUseLocation = vi.fn(() => ({ pathname: '/' }))

// Mock react-router-dom
vi.mock('react-router-dom', () => ({
  useLocation: () => mockUseLocation(),
  NavLink: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string | ((props: { isActive: boolean }) => string) }) => {
    const classValue = typeof className === 'function' ? className({ isActive: to === '/' }) : className
    return <a href={to} className={classValue} data-testid={`navlink-${to}`}>{children}</a>
  }
}))

// Mock motion components
vi.mock('motion/react', () => ({
  motion: {
    aside: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <aside data-testid="motion-aside" {...props}>{children}</aside>
    ),
    div: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <div data-testid="motion-div" {...props}>{children}</div>
    ),
    p: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <p data-testid="motion-p" {...props}>{children}</p>
    )
  },
  useAnimation: () => ({})
}))

// Mock clsx
vi.mock('clsx', () => ({
  default: (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(' ')
}))

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('navigation links', () => {
    it('renders all navigation links', async () => {
      render(<Sidebar />)
      
      await waitFor(() => {
        // Check for dashboard link
        expect(screen.getByTestId('navlink-/')).toBeInTheDocument()
        // Check for members link
        expect(screen.getByTestId('navlink-/members')).toBeInTheDocument()
        // Check for certificates link
        expect(screen.getByTestId('navlink-/certificates')).toBeInTheDocument()
        // Check for flyers link
        expect(screen.getByTestId('navlink-/flyers')).toBeInTheDocument()
        // Check for templates link
        expect(screen.getByTestId('navlink-/templates')).toBeInTheDocument()
        // Check for settings link
        expect(screen.getByTestId('navlink-/settings')).toBeInTheDocument()
      })
    })

    it('renders navigation link labels', async () => {
      render(<Sidebar />)
      
      await waitFor(() => {
        expect(screen.getByText(/panel de control/i)).toBeInTheDocument()
        expect(screen.getByText(/gestión de miembros/i)).toBeInTheDocument()
        expect(screen.getByText(/generar diplomas/i)).toBeInTheDocument()
        expect(screen.getByText(/volantes mensuales/i)).toBeInTheDocument()
        expect(screen.getByText(/plantillas/i)).toBeInTheDocument()
        expect(screen.getByText(/configuración/i)).toBeInTheDocument()
      })
    })

    it('renders navigation icons', async () => {
      render(<Sidebar />)
      
      await waitFor(() => {
        // Each nav item should have an icon (material-symbols-outlined)
        const icons = document.querySelectorAll('.material-symbols-outlined')
        expect(icons.length).toBeGreaterThanOrEqual(6)
      })
    })
  })

  describe('active route highlighting', () => {
    it('highlights current route as active', async () => {
      // Mock location.pathname to be '/members'
      mockUseLocation.mockReturnValue({ pathname: '/members' })
      
      render(<Sidebar />)
      
      await waitFor(() => {
        const membersLink = screen.getByTestId('navlink-/members')
        // The active class should include 'bg-primary/10' and 'text-primary'
        expect(membersLink).toHaveClass('bg-primary/10')
        expect(membersLink).toHaveClass('text-primary')
      })
    })

    it('does not highlight inactive routes', async () => {
      // Mock location.pathname to be '/members'
      mockUseLocation.mockReturnValue({ pathname: '/members' })
      
      render(<Sidebar />)
      
      await waitFor(() => {
        const dashboardLink = screen.getByTestId('navlink-/')
        // Inactive routes should have text-slate-600 or similar
        expect(dashboardLink).not.toHaveClass('bg-primary/10')
      })
    })
  })

  describe('sidebar interaction', () => {
    it('renders sidebar with collapse/expand functionality', async () => {
      render(<Sidebar />)
      
      await waitFor(() => {
        // The sidebar should be rendered in the document
        const sidebar = document.querySelector('#aside_bar')
        expect(sidebar).toBeInTheDocument()
      })
    })

    it('renders sidebar header with app title', async () => {
      render(<Sidebar />)
      
      await waitFor(() => {
        expect(screen.getByText(/gestión de aniversarios/i)).toBeInTheDocument()
        expect(screen.getByText(/panel de servicios/i)).toBeInTheDocument()
      })
    })

    it('renders sidebar with logo icon', async () => {
      render(<Sidebar />)
      
      await waitFor(() => {
        expect(screen.getByText(/diversity_3/i)).toBeInTheDocument()
      })
    })
  })
})
