import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '../../utils/renderWithProviders'
import { createMockMember } from '../../utils/mockMembers'
import { MemberList } from '@/components/members/MemberList'

vi.mock('@/hooks/members/useMemberSort', () => ({
  useMemberSort: vi.fn(() => ({
    sortConfig: null,
    handleSort: vi.fn(),
    getSortIcon: vi.fn(() => null)
  }))
}))

vi.mock('@/hooks/useModal', () => ({
  useModal: vi.fn(() => ({
    open: vi.fn()
  }))
}))

vi.mock('@/hooks/useToast', () => ({
  useToast: vi.fn(() => ({
    success: vi.fn(),
    error: vi.fn()
  }))
}))

describe('MemberList', () => {
  const mockUpdateMember = vi.fn()
  const mockDeleteMember = vi.fn()
  const mockGenerateCertificate = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('table rendering', () => {
    it('renders member table with all members', () => {
      const mockMembers = [
        createMockMember({ id: 1, name: 'Alice', sobrietyDate: '2020-01-15' }),
        createMockMember({ id: 2, name: 'Bob', sobrietyDate: '2019-06-20' }),
        createMockMember({ id: 3, name: 'Charlie', sobrietyDate: '0000-03-10' })
      ]

      render(
        <MemberList
          membersActions={{ updateMember: mockUpdateMember, deleteMember: mockDeleteMember }}
          processedMembers={mockMembers}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      expect(screen.getAllByText('Alice')).toHaveLength(2) // Desktop and mobile views
      expect(screen.getAllByText('Bob')).toHaveLength(2)
      expect(screen.getAllByText('Charlie')).toHaveLength(2)
    })
  })

  describe('empty state', () => {
    it('displays empty state when no members', () => {
      render(
        <MemberList
          membersActions={{ updateMember: mockUpdateMember, deleteMember: mockDeleteMember }}
          processedMembers={[]}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Both desktop and mobile empty states are rendered
      expect(screen.getAllByText(/no se encontraron miembros/i)).toHaveLength(2)
    })
  })

  describe('action buttons', () => {
    it('renders action buttons for each member', () => {
      const mockMembers = [
        createMockMember({ id: 1, name: 'Alice', sobrietyDate: '2020-01-15' }),
        createMockMember({ id: 2, name: 'Bob', sobrietyDate: '2019-06-20' }),
        createMockMember({ id: 3, name: 'Charlie', sobrietyDate: '0000-03-10' })
      ]

      render(
        <MemberList
          membersActions={{ updateMember: mockUpdateMember, deleteMember: mockDeleteMember }}
          processedMembers={mockMembers}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      const certificateButtons = screen.getAllByTitle(/generar diploma/i)
      const editButtons = screen.getAllByTitle(/editar miembro/i)
      const deleteButtons = screen.getAllByTitle(/eliminar miembro/i)

      expect(certificateButtons).toHaveLength(3)
      expect(editButtons).toHaveLength(3)
      expect(deleteButtons).toHaveLength(3)
    })
  })

  describe('mobile view', () => {
    it('renders mobile card view with member data', () => {
      const mockMembers = [
        createMockMember({ id: 1, name: 'Alice', sobrietyDate: '2020-01-15' })
      ]

      render(
        <MemberList
          membersActions={{ updateMember: mockUpdateMember, deleteMember: mockDeleteMember }}
          processedMembers={mockMembers}
          handleGenerateCertificate={mockGenerateCertificate}
        />
      )

      // Member is rendered in both desktop table and mobile card
      const aliceElements = screen.getAllByText('Alice')
      expect(aliceElements.length).toBeGreaterThanOrEqual(1)
    })
  })
})
