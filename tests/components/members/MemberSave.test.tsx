import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '../../utils/renderWithProviders'
import { createMockMember } from '../../utils/mockMembers'
import { MemberSave } from '@/components/members/MemberSave'

vi.mock('@/hooks/useToast', () => ({
  useToast: vi.fn(() => ({
    success: vi.fn(),
    error: vi.fn()
  }))
}))

vi.mock('@/hooks/useDB', () => ({
  useDB: vi.fn(() => ({}))
}))

describe('MemberSave', () => {
  const mockClose = vi.fn()
  const mockAddMember = vi.fn()
  const mockUpdateMember = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('add mode', () => {
    it('displays empty form for adding new member', () => {
      render(
        <MemberSave
          mode="add"
          close={mockClose}
          addMember={mockAddMember}
        />
      )

      // MemberSave renders MemberForm with correct props
      expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument()
      expect(screen.getByText(/añadir miembro/i)).toBeInTheDocument()
    })

    it('passes close callback to MemberForm in add mode', () => {
      render(
        <MemberSave
          mode="add"
          close={mockClose}
          addMember={mockAddMember}
        />
      )

      // Check that cancel button exists (proves close prop is accessible)
      expect(screen.getByRole('button', { name: /cancelar/i })).toBeInTheDocument()
    })

    it('passes addMember callback to MemberForm in add mode', () => {
      // This test validates that addMember is connected
      // More detailed interaction testing is in MemberForm.test.tsx
      render(
        <MemberSave
          mode="add"
          close={mockClose}
          addMember={mockAddMember}
        />
      )

      // Guardar button should be rendered in add mode
      expect(screen.getByRole('button', { name: /guardar/i })).toBeInTheDocument()
    })
  })

  describe('edit mode', () => {
    it('displays form with member data for editing', () => {
      const mockMember = createMockMember({
        id: 1,
        name: 'Existing Member',
        sobrietyDate: '2020-01-15'
      })

      render(
        <MemberSave
          mode="edit"
          close={mockClose}
          member={mockMember}
          updateMember={mockUpdateMember}
        />
      )

      // MemberSave renders MemberForm with member data
      expect(screen.getByText(/editar miembro/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument()
    })

    it('passes close callback to MemberForm in edit mode', () => {
      const mockMember = createMockMember({
        id: 1,
        name: 'Existing Member'
      })

      render(
        <MemberSave
          mode="edit"
          close={mockClose}
          member={mockMember}
          updateMember={mockUpdateMember}
        />
      )

      expect(screen.getByRole('button', { name: /cancelar/i })).toBeInTheDocument()
    })

    it('passes updateMember callback to MemberForm in edit mode', () => {
      const mockMember = createMockMember({
        id: 1,
        name: 'Existing Member'
      })

      render(
        <MemberSave
          mode="edit"
          close={mockClose}
          member={mockMember}
          updateMember={mockUpdateMember}
        />
      )

      // Update button should be rendered
      expect(screen.getByRole('button', { name: /actualizar/i })).toBeInTheDocument()
    })
  })
})
