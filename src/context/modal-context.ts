import { createContext } from "react";

import type { ModalActions } from "@/components/ui/overlay/Modal";

export const ModalContext = createContext<ModalActions | null>(null);