import clsx from "clsx";
import { motion, AnimatePresence, type Variants } from 'motion/react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ModalContext } from "@/context/modal-context";

export type ModalVariant = "danger" | "info" | "default";
export type ModalSize = "sm" | "md" | "lg" | "fullscreen";

export type ModalOptions = {
  title?: string;
  description?: string;

  /** Custom content. If provided, it replaces the confirm layout. */
  content?: React.ReactNode | ((api: { close: () => void }) => React.ReactNode);

  confirmText?: string;
  cancelText?: string;
  variant?: ModalVariant;
  size?: ModalSize;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  closeOnBackdrop?: boolean;
};

export type ModalActions = {
  open: (options: ModalOptions) => void;
  close: () => void;
};

export const ModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [options, setOptions] = useState<ModalOptions | null>(null);
  const [open, setOpen] = useState(false);

  const openModal = useCallback((opts: ModalOptions) => {
    setOptions(opts);
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
  }, []);

  const value = useMemo(() => ({ open: openModal, close: closeModal }), [openModal, closeModal]);

  return (
    <ModalContext.Provider value={value}>
      {children}
      {typeof document !== "undefined" && document.body
        ? createPortal(
          <ModalRoot open={open} options={options} onClose={closeModal} />,
          document.body
        )
        : null}
    </ModalContext.Provider>
  );
};

/* ---------------- Modal implementation ---------------- */

const backdropVariants: Variants = {
  hidden: {
    opacity: 0,
    backdropFilter: 'blur(0px)'
  },
  visible: {
    opacity: 1,
    backdropFilter: 'blur(4px)',
    transition: {
      duration: 0.3
    }
  },
  exit: {
    opacity: 0,
    backdropFilter: 'blur(0px)',
    transition: {
      duration: 0.2,
      when: "afterChildren",
      ease: 'easeOut'
    }
  }
};

const modalVariants: Variants = {
  hidden: {
    y: -20,
    opacity: 0,
    scale: 0.95
  },
  visible: {
    y: 0,
    opacity: 1,
    scale: 1,
    transition: {
      type: 'tween',
      ease: "easeIn",
      delay: 0.1
    }
  },
  exit: {
    y: -20,
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: 0.2,
      ease: "easeOut"
    }
  }
};

const ModalRoot: React.FC<{
  open: boolean;
  options: ModalOptions | null;
  onClose: () => void;
}> = ({ open, options, onClose }) => {
  const backdropRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!options) return null;

  const {
    title,
    description,
    content,
    confirmText = "Confirmar",
    cancelText = "Cancelar",
    variant = "default",
    size = "sm",
    onConfirm,
    onCancel,
    closeOnBackdrop = true,
  } = options;

  const handleBackdropMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!closeOnBackdrop) return;
    if (e.target === backdropRef.current) {
      onCancel?.();
      onClose();
    }
  };

  const handleConfirm = async () => {
    try {
      await onConfirm?.();
    } finally {
      onClose();
    }
  };

  const handleCancel = () => {
    onCancel?.();
    onClose();
  };

  const iconByVariant: Record<ModalVariant, { icon: string; bg: string; color: string }> = {
    danger: { icon: "warning", bg: "bg-red-50 dark:bg-red-900/20", color: "text-red-600" },
    info: { icon: "info", bg: "bg-blue-50 dark:bg-blue-900/20", color: "text-blue-600" },
    default: { icon: "help", bg: "bg-slate-100 dark:bg-slate-800", color: "text-slate-600" },
  };

  const v = iconByVariant[variant];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key='modal-backdrop'
          ref={backdropRef}
          onMouseDown={handleBackdropMouseDown}
          className={clsx(
            "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50",
          )}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.div
            variants={modalVariants}
            className={clsx(
              "bg-white dark:bg-slate-900 rounded-xl p-6 w-full shadow-2xl",
              size === "sm" && "max-w-sm",
              size === "md" && "max-w-md",
              size === "lg" && "max-w-2xl",
              size === "fullscreen" && "h-full w-full max-w-none rounded-none",
            )}
          >
            {content ? (
              <div className="w-full">
                {typeof content === "function" ? content({ close: onClose }) : content}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 text-center">
                <div className={clsx("p-3 rounded-full", v.bg, v.color)}>
                  <span className="material-symbols-outlined text-3xl">{v.icon}</span>
                </div>

                <div>
                  {title && <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{title}</h3>}
                  {description && <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>}
                </div>

                <div className="flex gap-3 w-full mt-2">
                  <button
                    onClick={handleCancel}
                    className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    {cancelText}
                  </button>
                  <button
                    onClick={handleConfirm}
                    className={clsx(
                      "flex-1 px-4 py-2.5 text-sm font-bold text-white rounded-lg transition-colors shadow-sm",
                      variant === "danger" && "bg-red-600 hover:bg-red-700",
                      variant === "info" && "bg-blue-600 hover:bg-blue-700",
                      variant === "default" && "bg-slate-700 hover:bg-slate-800"
                    )}
                  >
                    {confirmText}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ModalProvider;