import type { Member } from '@/types'

export function createMockMember(overrides: Partial<Member> = {}): Member {
  return {
    id: 1,
    name: 'Test User',
    sobrietyDate: '2020-01-15',
    ...overrides
  }
}

export const mockMembers: Member[] = [
  createMockMember({ id: 1, name: 'Alice', sobrietyDate: '2020-01-15' }),
  createMockMember({ id: 2, name: 'Bob', sobrietyDate: '2019-06-20' }),
  createMockMember({ id: 3, name: 'Charlie', sobrietyDate: '0000-03-10' })
]
