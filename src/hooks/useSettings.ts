import { useCallback, useEffect, useMemo, useState } from "react";

import { SettingRepository } from "@/db/repository/settings";
import { useDB } from '@/hooks/useDB';

import type { Settings } from "@/types";

export const useSetting = (key: Settings['key']) => {
  const [currentSetting, setCurrentSetting] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const db = useDB();

  const repository = useMemo(() => {
    return new SettingRepository(db);
  }, [db]);

  useEffect(() => {
    setLoading(true)

    repository.getById(key)
      .then(s => {
        setCurrentSetting(s)
      })
      .catch(setError)
      .finally(() => setLoading(false))

  }, [key, repository])


  const setSetting = useCallback(async (value: Settings['value']) => {
    const newData = { key, value }
    await repository.update(newData);
    setCurrentSetting(newData);

  }, [repository, key]);

  const refreshData = useCallback(async () => {
    try {
      setLoading(true)
      const s = await repository.getById(key)
      setCurrentSetting(s)

      return s
    } catch (error) {
      if (error instanceof Error) setError(error)

      return null
    } finally {
      setLoading(false)
    }

  }, [repository, key]);


  return [currentSetting?.value, setSetting, { loading, error }, refreshData] as const
}