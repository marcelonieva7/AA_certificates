import { createContext } from "react";

import type { ToastMessage } from "@/components/UI/Toast";

type ToastActions = {
  show: (msg: Omit<ToastMessage, "id">) => string;
  success: (text: string, duration?: number) => string;
  error: (text: string, duration?: number) => string;
  info: (text: string, duration?: number) => string;
  warning: (text: string, duration?: number) => string;
  dismiss: (id: string) => void;
};

export const ToastContext = createContext<ToastActions | null>(null);