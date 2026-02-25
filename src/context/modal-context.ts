import { createContext } from "react";

import type { ModalActions } from "@/components/UI/Modal";

export const ModalContext = createContext<ModalActions | null>(null);