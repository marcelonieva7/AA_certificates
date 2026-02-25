import { useContext } from "react";

import { DBContext } from "@/context/db-context";

export const useDB = (): IDBDatabase => {
  const ctx = useContext(DBContext);
  if (!ctx) {
    throw new Error("useDB must be used within DBProvider");
  }
  return ctx.db;
};
