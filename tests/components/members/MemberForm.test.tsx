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
      expect(screen.getByText(/incluir año/i)).toBeInTheDocument()
      expect(screen.getByText(/fecha de sobriedad/i)).toBeInTheDocument()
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

      const nameInput = screen.getByLabelText(/nombre/i) as HTMLInputElement
      await user.type(nameInput, 'Test User')
      const dateInput = nameInput.closest('form')?.querySelector('input[type="date"]') as HTMLInputElement
      expect(dateInput).toBeInTheDocument()
      if (dateInput) {
        await user.type(dateInput, '2020-01-15')
      }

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

      const nameInput = screen.getByLabelText(/nombre/i) as HTMLInputElement
      await user.type(nameInput, 'Test User')

      // Toggle hasYear off
      const toggle = screen.getByText(/incluir año/i)
      await user.click(toggle)

      // Wait for month/day to appear (they're in motion animation)
      await waitFor(() => {
        expect(screen.getByText((_content, element) => {
          return element?.textContent === 'Mes'
        })).toBeInTheDocument()
      })

      // Select month and day using getByText for labels, then find the associated select
      const monthLabel = screen.getByText((_content, element) => element?.textContent === 'Mes')
      const dayLabel = screen.getByText((_content, element) => element?.textContent === 'Día')
      const monthSelect = monthLabel.nextElementSibling as HTMLSelectElement
      const daySelect = dayLabel.nextElementSibling as HTMLSelectElement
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

      const toggle = screen.getByText(/incluir año/i)

      // Initially shows date input type
      const form = screen.getByLabelText(/nombre/i).closest('form')
      expect(form?.querySelector('input[type="date"]')).toBeInTheDocument()
      expect(screen.queryByText(/mes/i)).not.toBeInTheDocument()

      // Toggle to month/day
      await user.click(toggle)
      await waitFor(() => {
        expect(screen.getByText(/mes/i)).toBeInTheDocument()
        expect(screen.getByText(/día/i)).toBeInTheDocument()
      })
      expect(form?.querySelector('input[type="date"]')).not.toBeInTheDocument()

      // Toggle back to date
      await user.click(toggle)
      await waitFor(() => {
        expect(form?.querySelector('input[type="date"]')).toBeInTheDocument()
      })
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

      const closeButtons = screen.getAllByRole('button')
      const closeIconButtons = closeButtons.filter(btn => btn.querySelector('.material-symbols-outlined'))
      const closeButton = closeIconButtons[0]
      await user.click(closeButton)

      expect(mockClose).toHaveBeenCalled()
    })
  })
})
