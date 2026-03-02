import { useCallback, useEffect, useMemo, useState } from "react";

import { MemberRepository } from "@/db/repository/members";
import { useDB } from '@/hooks/useDB';

import type { Member, NewMember } from "../../types";

type Props = {
  lazy?: boolean
}

export const useMembers = ({ lazy = false }: Props = {}) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [currentMember, setCurrentMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const db = useDB();

  const repository = useMemo(() => {
    return new MemberRepository(db);
  }, [db]);

  useEffect(() => {
    if (lazy) return;

    setLoading(true);
    repository.getAll()
      .then(setMembers)
      .catch(err => setError(err))
      .finally(() => setLoading(false));
  }, [repository, lazy]);

  const getById = useCallback(async (id: Member['id']) => {
    const member = await repository.getById(id)
    setCurrentMember(member);
  }, [repository]);

  const addMember = useCallback(async (newMember: NewMember) => {
    const id = await repository.add(newMember);
    setMembers(prev => [...prev, { ...newMember, id }]);
  }, [repository]);


  const clearMembers = useCallback(async () => {
    await repository.clear();
    setMembers([]);
    setCurrentMember(null)
  }, [repository]);

  const addManyMembers = useCallback(async (members: NewMember[]) => {
    await repository.addMany(members);
    const newMembers = await repository.getAll()
    setMembers(newMembers);

  }, [repository]);

  const updateMember = useCallback(async (member: Member) => {
    await repository.update(member);
    setMembers(prev => prev.map(u => u.id === member.id ? member : u));
    setCurrentMember(prev => prev?.id === member.id ? member : prev);

  }, [repository]);

  const deleteMember = useCallback(async (id: number) => {
    await repository.delete(id);
    setMembers(prev => prev.filter(u => u.id !== id));
    setCurrentMember(prev => (prev?.id === id ? null : prev));

  }, [repository]);

  const reloadMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fresh = await repository.getAll();
      setMembers(fresh);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Load error"));
    } finally {
      setLoading(false);
    }
  }, [repository]);

  return {
    members,
    loading,
    error,
    getById,
    addMember,
    updateMember,
    deleteMember,
    reloadMembers,
    currentMember,
    clearMembers,
    addManyMembers
  };
}

/**
 * @deprecated Use useMembers instead. This alias is provided for backward compatibility.
 */
export const useMember = useMembers;