import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '../../utils/renderWithProviders'
import userEvent from '@testing-library/user-event'
import { MemberForm } from '@/components/members/MemberForm'

vi.mock('@/hooks/useToast', () => ({
  useToast: vi.fn(() => ({
    success: vi.fn(),
    error: vi.fn()
  }))
}))

vi.mock('@/hooks/useDB', () => ({
  useDB: vi.fn(() => ({}))
}))

describe('MemberForm', () => {
  const mockAddMember = vi.fn()
  const mockClose = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('form rendering', () => {
    it('renders form fields correctly', () => {
      render(<MemberForm mode="add" close={mockClose} addMember={mockAddMember} />)

      expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument()
      expect(screen.getByDisplayValue(/incluir año/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/fecha/i)).toBeInTheDocument()
    })

    it('renders with correct title in add mode', () => {
      render(<MemberForm mode="add" close={mockClose} addMember={mockAddMember} />)

      expect(screen.getByText(/añadir miembro/i)).toBeInTheDocument()
    })

    it('renders with correct title in edit mode when member provided', () => {
      const mockMember = {
        id: 1,
        name: 'Test Member',
        sobrietyDate: '2020-01-15'
      }
      const mockUpdateMember = vi.fn()

      render(<MemberForm mode="edit" member={mockMember} close={mockClose} updateMember={mockUpdateMember} />)

      expect(screen.getByText(/editar miembro/i)).toBeInTheDocument()
    })
  })

  describe('form validation', () => {
    it('validates required name field', async () => {
      const user = userEvent.setup()
      render(<MemberForm mode="add" close={mockClose} addMember={mockAddMember} />)

      const submitButton = screen.getByRole('button', { name: /guardar/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/el nombre es obligatorio/i)).toBeInTheDocument()
      })
      expect(mockAddMember).not.toHaveBeenCalled()
    })

    it('submits form with valid data when hasYear is true', async () => {
      const user = userEvent.setup()
      render(<MemberForm mode="add" close={mockClose} addMember={mockAddMember} />)

      await user.type(screen.getByLabelText(/nombre/i), 'Test User')
      const dateInput = screen.getByLabelText(/fecha/i) as HTMLInputElement
      await user.type(dateInput, '2020-01-15')

      const submitButton = screen.getByRole('button', { name: /guardar/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockAddMember).toHaveBeenCalledWith({
          name: 'Test User',
          sobrietyDate: '2020-01-15'
        })
      })
      expect(mockClose).toHaveBeenCalled()
    })

    it('submits form with valid data when hasYear is false', async () => {
      const user = userEvent.setup()
      render(<MemberForm mode="add" close={mockClose} addMember={mockAddMember} />)

      await user.type(screen.getByLabelText(/nombre/i), 'Test User')

      // Toggle hasYear off
      const toggle = screen.getByLabelText(/incluir año/i)
      await user.click(toggle)

      // Select month and day
      const monthSelect = screen.getByLabelText(/mes/i)
      const daySelect = screen.getByLabelText(/día/i)
      await user.selectOptions(monthSelect, '03')
      await user.selectOptions(daySelect, '15')

      const submitButton = screen.getByRole('button', { name: /guardar/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockAddMember).toHaveBeenCalledWith({
          name: 'Test User',
          sobrietyDate: '0000-03-15'
        })
      })
      expect(mockClose).toHaveBeenCalled()
    })
  })

  describe('date toggle', () => {
    it('toggles between date and month/day inputs', async () => {
      const user = userEvent.setup()
      render(<MemberForm mode="add" close={mockClose} addMember={mockAddMember} />)

      const toggle = screen.getByLabelText(/incluir año/i)

      // Initially shows date input
      expect(screen.getByLabelText(/fecha/i)).toBeInTheDocument()
      expect(screen.queryByText(/mes/i)).not.toBeInTheDocument()

      // Toggle to month/day
      await user.click(toggle)
      expect(screen.getByText(/mes/i)).toBeInTheDocument()
      expect(screen.getByText(/día/i)).toBeInTheDocument()
      expect(screen.queryByLabelText(/fecha/i)).not.toBeInTheDocument()

      // Toggle back to date
      await user.click(toggle)
      expect(screen.getByLabelText(/fecha/i)).toBeInTheDocument()
      expect(screen.queryByText(/mes/i)).not.toBeInTheDocument()
    })
  })

  describe('edit mode', () => {
    it('populates form with member data in edit mode', async () => {
      const mockMember = {
        id: 1,
        name: 'Existing Member',
        sobrietyDate: '2020-01-15'
      }
      const mockUpdateMember = vi.fn()

      render(<MemberForm mode="edit" member={mockMember} close={mockClose} updateMember={mockUpdateMember} />)

      await waitFor(() => {
        const nameInput = screen.getByLabelText(/nombre/i) as HTMLInputElement
        expect(nameInput.value).toBe('Existing Member')
      })
    })

    it('populates form with month/day format for sobrietyDate without year', async () => {
      const mockMember = {
        id: 1,
        name: 'Existing Member',
        sobrietyDate: '0000-03-15'
      }
      const mockUpdateMember = vi.fn()

      render(<MemberForm mode="edit" member={mockMember} close={mockClose} updateMember={mockUpdateMember} />)

      await waitFor(() => {
        const nameInput = screen.getByLabelText(/nombre/i) as HTMLInputElement
        expect(nameInput.value).toBe('Existing Member')
        expect(screen.getByLabelText(/incluir año/i)).not.toBeChecked()
        expect(screen.queryByLabelText(/fecha/i)).not.toBeInTheDocument()
        expect(screen.getByText(/mes/i)).toBeInTheDocument()
        expect(screen.getByText(/día/i)).toBeInTheDocument()
      })
    })

    it('calls updateMember in edit mode', async () => {
      const user = userEvent.setup()
      const mockMember = {
        id: 1,
        name: 'Existing Member',
        sobrietyDate: '2020-01-15'
      }
      const mockUpdateMember = vi.fn(() => Promise.resolve())

      render(<MemberForm mode="edit" member={mockMember} close={mockClose} updateMember={mockUpdateMember} />)

      const submitButton = screen.getByRole('button', { name: /actualizar/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockUpdateMember).toHaveBeenCalledWith({
          id: 1,
          name: 'Existing Member',
          sobrietyDate: '2020-01-15'
        })
      })
    })
  })

  describe('cancel action', () => {
    it('calls close when cancel button is clicked', async () => {
      const user = userEvent.setup()
      render(<MemberForm mode="add" close={mockClose} addMember={mockAddMember} />)

      const cancelButton = screen.getByRole('button', { name: /cancelar/i })
      await user.click(cancelButton)

      expect(mockClose).toHaveBeenCalled()
    })

    it('calls close when close icon is clicked', async () => {
      const user = userEvent.setup()
      render(<MemberForm mode="add" close={mockClose} addMember={mockAddMember} />)

      const closeButton = screen.getByRole('button').querySelector('.material-symbols-outlined') as HTMLElement
      await user.click(closeButton)

      expect(mockClose).toHaveBeenCalled()
    })
  })
})
