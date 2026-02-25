import React, { useEffect, useState } from "react";

import { dbManager } from "./config";
import { DBContext } from "@/context/db-context";

export const DBProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<IDBDatabase | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    dbManager
      .getDB()
      .then(database => {
        if (!cancelled) setDb(database);
      })
      .catch(err => {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error("DB Error"));
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    throw error;
  }

  if (!db) {
    return null;
  }

  return (
    <DBContext.Provider value={{ db }}>
      {children}
    </DBContext.Provider>
  );
};