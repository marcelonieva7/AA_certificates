import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '../../utils/renderWithProviders'
import userEvent from '@testing-library/user-event'
import { createMockMember } from '../../utils/mockMembers'
import { MembersFilter } from '@/components/members/MembersFilter'

describe('MembersFilter', () => {
  const mockSetSearchTerm = vi.fn()
  const mockSetMonth = vi.fn()
  const mockSetYear = vi.fn()
  const mockSetCurrentWeek = vi.fn()
  const mockResetFilters = vi.fn()

  const mockFilters = {
    searchTerm: '',
    sortConfig: null,
    month: 'all',
    year: 'all',
    week: false
  }

  const mockFiltersActions = {
    setSearchTerm: mockSetSearchTerm,
    setMonth: mockSetMonth,
    setYear: mockSetYear,
    setCurrentWeek: mockSetCurrentWeek,
    resetFilters: mockResetFilters,
    setSortConfig: vi.fn()
  }

  const mockMembers = [
    createMockMember({ id: 1, name: 'Alice', sobrietyDate: '2020-01-15' }),
    createMockMember({ id: 2, name: 'Bob', sobrietyDate: '2019-06-20' })
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('filter controls', () => {
    it('renders filter controls', () => {
      render(
        <MembersFilter members={mockMembers} filters={mockFilters} filtersActions={mockFiltersActions} />
      )

      expect(screen.getByText(/esta semana/i)).toBeInTheDocument()
      expect(screen.getByText(/este mes/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/buscar por nombre/i)).toBeInTheDocument()
    })
  })

  describe('search', () => {
    it('handles search input', async () => {
      const user = userEvent.setup()
      render(
        <MembersFilter members={mockMembers} filters={mockFilters} filtersActions={mockFiltersActions} />
      )

      const searchInput = screen.getByPlaceholderText(/buscar por nombre/i)
      await user.type(searchInput, 'Alice')

      expect(searchInput).toHaveValue('Alice')
    })
  })

  describe('filters', () => {
    it('applies month filter', async () => {
      const user = userEvent.setup()
      render(
        <MembersFilter members={mockMembers} filters={mockFilters} filtersActions={mockFiltersActions} />
      )

      const thisMonthButton = screen.getByText(/este mes/i)
      await user.click(thisMonthButton)

      expect(mockSetMonth).toHaveBeenCalledWith(expect.any(String))
    })

    it('applies this week filter', async () => {
      const user = userEvent.setup()
      render(
        <MembersFilter members={mockMembers} filters={mockFilters} filtersActions={mockFiltersActions} />
      )

      const thisWeekButton = screen.getByText(/esta semana/i)
      await user.click(thisWeekButton)

      expect(mockSetCurrentWeek).toHaveBeenCalled()
    })
  })
})
