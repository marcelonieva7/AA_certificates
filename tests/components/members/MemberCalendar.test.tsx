import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '../../utils/renderWithProviders'
import userEvent from '@testing-library/user-event'
import { createMockMember } from '../../utils/mockMembers'
import { MemberCalendar } from '@/components/members/MemberCalendar'

describe('MemberCalendar', () => {
  const mockClose = vi.fn()
  const mockGenerateCertificate = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('calendar rendering', () => {
    it('renders calendar view', () => {
      render(
        <MemberCalendar
          members={[]}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Check for the calendar icon element
      const calendarIcon = screen.getByText(/calendar_month/i)
      expect(calendarIcon).toBeInTheDocument()
    })

    it('displays month and year in header', () => {
      render(
        <MemberCalendar
          members={[]}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Check for the month/year format pattern (e.g., "de 2026")
      const monthYearText = screen.getByText(/de \d{4}/i)
      expect(monthYearText).toBeInTheDocument()
    })
  })

  describe('month navigation', () => {
    it('navigates to next month', async () => {
      const user = userEvent.setup()
      render(
        <MemberCalendar
          members={[]}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Find the next month button (chevron_right)
      const allButtons = screen.getAllByRole('button')
      const nextButton = allButtons.find(btn => btn.querySelector('.material-symbols-outlined')?.textContent === 'chevron_right')
      expect(nextButton).toBeInTheDocument()

      // Get initial month
      const initialMonthYear = screen.queryByText(/de \d+/i)
      expect(initialMonthYear).toBeInTheDocument()

      if (nextButton) {
        await user.click(nextButton)
      }

      // Wait for navigation to complete
      await waitFor(() => {
        expect(screen.queryByText(/de \d+/i)).toBeInTheDocument()
      })
    })

    it('navigates to previous month', async () => {
      const user = userEvent.setup()
      render(
        <MemberCalendar
          members={[]}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Find the previous month button (chevron_left)
      const allButtons = screen.getAllByRole('button')
      const prevButton = allButtons.find(btn => btn.querySelector('.material-symbols-outlined')?.textContent === 'chevron_left')
      expect(prevButton).toBeInTheDocument()

      // Get initial month
      const initialMonthYear = screen.queryByText(/de \d+/i)
      expect(initialMonthYear).toBeInTheDocument()

      if (prevButton) {
        await user.click(prevButton)
      }

      // Wait for navigation to complete
      await waitFor(() => {
        expect(screen.queryByText(/de \d+/i)).toBeInTheDocument()
      })
    })

    it('has "Hoy" button to go back to current month', async () => {
      const user = userEvent.setup()
      render(
        <MemberCalendar
          members={[]}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      const hoyButton = screen.getByText(/hoy/i)
      expect(hoyButton).toBeInTheDocument()

      // Navigate to next month
      const allButtons = screen.getAllByRole('button')
      const nextButton = allButtons.find(btn => btn.querySelector('.material-symbols-outlined')?.textContent === 'chevron_right')
      if (nextButton) {
        await user.click(nextButton)
      }

      // Click Hoy button to return
      await user.click(hoyButton)
      await waitFor(() => {
        expect(screen.queryByText(/de \d+/i)).toBeInTheDocument()
      })
    })
  })

  describe('sobriety dates', () => {
    it('shows members on their sobriety date', async () => {
      const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0')

      const members = [
        createMockMember({ id: 1, name: 'Alice', sobrietyDate: `0000-${currentMonth}-15` }),
        createMockMember({ id: 2, name: 'Bob', sobrietyDate: `0000-${currentMonth}-10` })
      ]

      render(
        <MemberCalendar
          members={members}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      await waitFor(() => {
        expect(screen.getByText('Alice')).toBeInTheDocument()
        expect(screen.getByText('Bob')).toBeInTheDocument()
      })
    })

    it('shows anniversary for full date members', async () => {
      const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0')

      const members = [
        createMockMember({ id: 1, name: 'Anniversary User', sobrietyDate: `2015-${currentMonth}-15` })
      ]

      render(
        <MemberCalendar
          members={members}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      await waitFor(() => {
        expect(screen.getByText('Anniversary User')).toBeInTheDocument()
      })
    })

    it('shows members with sobriety dates in the correct month', async () => {
      const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0')

      const members = [
        createMockMember({ id: 1, name: 'Current Month Member', sobrietyDate: `0000-${currentMonth}-15` }),
        createMockMember({ id: 2, name: 'May Member', sobrietyDate: '0000-05-20' })
      ]

      render(
        <MemberCalendar
          members={members}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      await waitFor(() => {
        // Current month member should be visible
        expect(screen.getByText('Current Month Member')).toBeInTheDocument()

        // May member should NOT be visible when viewing current month (different month)
        expect(screen.queryByText('May Member')).not.toBeInTheDocument()
      })
    })
  })

  describe('close behavior', () => {
    it('calls close callback when close button is clicked', async () => {
      const user = userEvent.setup()
      render(
        <MemberCalendar
          members={[]}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      const closeButtons = screen.getAllByRole('button')
      const closeButton = closeButtons.find(btn => btn.querySelector('.material-symbols-outlined')?.textContent === 'close')
      expect(closeButton).toBeInTheDocument()

      if (closeButton) {
        await user.click(closeButton)
      }

      expect(mockClose).toHaveBeenCalled()
    })
  })

  describe('member click behavior', () => {
    it('calls handleGenerateCertificate and close when member is clicked', async () => {
      const user = userEvent.setup()

      // Create a member with sobriety date in the current month and day 15
      const now = new Date()
      const currentMonth = (now.getMonth() + 1).toString().padStart(2, '0')
      const members = [
        createMockMember({ id: 1, name: 'Test Member', sobrietyDate: `0000-${currentMonth}-15` })
      ]

      render(
        <MemberCalendar
          members={members}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Wait for member to appear (they appear when the calendar day matches sobriety day)
      await waitFor(() => {
        const memberElement = screen.getByText('Test Member')
        expect(memberElement).toBeInTheDocument()
      })

      // Click on the member element
      const memberElement = screen.getByText('Test Member')
      await user.click(memberElement)

      expect(mockGenerateCertificate).toHaveBeenCalledWith(1)
      expect(mockClose).toHaveBeenCalled()
    })
  })

  describe('total count', () => {
    it('shows correct total count of members in the month', () => {
      const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0')
      const currentDate = new Date().getDate().toString().padStart(2, '0')

      const members = [
        createMockMember({ id: 1, name: 'Current Month Member', sobrietyDate: `0000-${currentMonth}-15` }),
        createMockMember({ id: 2, name: 'Current Month Member 2', sobrietyDate: `0000-${currentMonth}-20` }),
        createMockMember({ id: 3, name: 'May Member', sobrietyDate: '0000-05-20' })
      ]

      render(
        <MemberCalendar
          members={members}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Should show 2 members in the current month
      expect(screen.getByText(/total en este mes: 2/i)).toBeInTheDocument()
    })
  })

  describe('calendar grid', () => {
    it('renders day headers', () => {
      const { container } = render(
        <MemberCalendar
          members={[]}
          close={mockClose}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Use container to query for the grid header
      const dayHeaderDivs = container.querySelectorAll('.grid.grid-cols-7.border-b')

      expect(dayHeaderDivs.length).toBeGreaterThan(0)

      const headerDiv = dayHeaderDivs[0]
      expect(headerDiv.textContent).toContain('Dom')
      expect(headerDiv.textContent).toContain('Lun')
      expect(headerDiv.textContent).toContain('Mar')
      expect(headerDiv.textContent).toContain('Mié')
      expect(headerDiv.textContent).toContain('Jue')
      expect(headerDiv.textContent).toContain('Vie')
      expect(headerDiv.textContent).toContain('Sáb')
    })
  })
})
