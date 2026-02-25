import { createContext } from "react";

import type { DBContextValue } from "@/db/types";

export const DBContext = createContext<DBContextValue | null>(null);