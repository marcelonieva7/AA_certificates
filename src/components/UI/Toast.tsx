import clsx from "clsx";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ToastContext } from "@/context/toast-context";

export type ToastType = "success" | "error" | "info" | "warning";

export type ToastMessage = {
  id: string;
  type: ToastType;
  text: string;
  duration?: number; // ms
};

let uid = 0;
const genId = () => `${Date.now().toString(36)}-${++uid}`;

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const show = useCallback((msg: Omit<ToastMessage, "id">) => {
    const id = genId();
    const m: ToastMessage = { id, ...msg };
    setToasts((s) => [m, ...s]); // newest on top
    return id;
  }, []);

  const success = useCallback((text: string, duration?: number) => show({ type: "success", text, duration }), [show]);
  const error = useCallback((text: string, duration?: number) => show({ type: "error", text, duration }), [show]);
  const info = useCallback((text: string, duration?: number) => show({ type: "info", text, duration }), [show]);
  const warning = useCallback((text: string, duration?: number) => show({ type: "warning", text, duration }), [show]);

  const dismiss = useCallback((id: string) => {
    setToasts((s) => s.filter((t) => t.id !== id));
  }, []);

  const value = useMemo(() => ({ show, success, error, info, warning, dismiss }), [show, success, error, info, warning, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(<ToastContainer toasts={toasts} onRemove={dismiss} />, document.body)}
    </ToastContext.Provider>
  );
};

// ----------------- Toast container & item -----------------

const DEFAULT_DURATION = 4000;

const ToastContainer: React.FC<{ toasts: ToastMessage[]; onRemove: (id: string) => void }> = ({ toasts, onRemove }) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-9999 flex items-start px-4 py-6 sm:items-start sm:p-6">
      <div className="ml-auto w-full max-w-xs space-y-3">
        {toasts.map((t) => (
          <ToastItem key={t.id} message={t} onDone={() => onRemove(t.id)} />
        ))}
      </div>
    </div>
  );
};

const ToastItem: React.FC<{ message: ToastMessage; onDone: () => void }> = ({ message, onDone }) => {
  const { type, text, duration } = message;
  const [exiting, setExiting] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const ms = duration ?? DEFAULT_DURATION;
    // Auto dismiss
    timeoutRef.current = window.setTimeout(() => setExiting(true), ms);
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, [duration]);

  // When exit animation ends, notify container to remove it from the list
  const onAnimationEnd = (e: React.AnimationEvent) => {
    if (exiting && e.currentTarget === e.target) {
      onDone();
    }
  };

  const handleClose = () => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setExiting(true);
  };

  const baseClasses = clsx(
    "mb-2 p-4 rounded-lg flex items-center gap-2 pointer-events-auto shadow-lg border",
    type === "success" ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/70 dark:text-green-300 dark:border-green-800" :
      type === 'error' ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/80 dark:text-red-300 dark:border-red-800" :
        type === 'info' ? "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/80 dark:text-sky-300 dark:border-sky-800" :
          type === 'warning' && "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/80 dark:text-amber-300 dark:border-amber-800"
  );

  return (
    <div
      role="status"
      aria-live="polite"
      onAnimationEnd={onAnimationEnd}
      className={clsx(exiting ? "toast-exit" : "toast-enter", 'backdrop-blur-md')}
    >
      <div className={baseClasses}>
        <span className="material-symbols-outlined" aria-hidden>
          {type === "success" ? "check_circle" : "error"}
        </span>
        <div className="flex-1 text-sm font-medium wrap-break-word">{text}</div>
        <button
          onClick={handleClose}
          aria-label="Cerrar"
          className="ml-2 inline-flex h-7 w-7 items-center justify-center rounded-full text-sm leading-none opacity-70 hover:opacity-100 focus:outline-none"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
    </div>
  );
};

export default ToastProvider;
