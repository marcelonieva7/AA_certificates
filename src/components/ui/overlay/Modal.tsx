'use client';

import clsx from 'clsx';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/utils';

export type ModalVariant = 'danger' | 'info' | 'default';
export type ModalSize = 'sm' | 'md' | 'lg' | 'fullscreen';

export type ModalOptions = {
  title?: string;
  description?: string;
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

interface ModalContextValue {
  open: (options: ModalOptions) => void;
  close: () => void;
}

const ModalContext = React.createContext<ModalContextValue | null>(null);

export const useModal = () => {
  const ctx = React.useContext(ModalContext);
  if (!ctx) throw new Error('useModal must be used inside ModalProvider');
  return ctx;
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
      {typeof document !== 'undefined' && document.body
        ? createPortal(
            <ModalRoot open={open} options={options} onClose={closeModal} />,
            document.body
          )
        : null}
    </ModalContext.Provider>
  );
};

const iconByVariant: Record<ModalVariant, { icon: string; bg: string; color: string }> = {
  danger: { icon: 'warning', bg: 'bg-red-50 dark:bg-red-900/20', color: 'text-red-600 dark:text-red-400' },
  info: { icon: 'info', bg: 'bg-blue-50 dark:bg-blue-900/20', color: 'text-blue-600 dark:text-blue-400' },
  default: { icon: 'help', bg: 'bg-slate-100 dark:bg-slate-800', color: 'text-slate-600 dark:text-slate-400' },
};

const ModalRoot: React.FC<{
  open: boolean;
  options: ModalOptions | null;
  onClose: () => void;
}> = ({ open, options, onClose }) => {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const handleConfirm = useCallback(async () => {
    try {
      await options?.onConfirm?.();
    } finally {
      onClose();
    }
  }, [options, onClose]);

  const handleCancel = useCallback(() => {
    options?.onCancel?.();
    onClose();
  }, [options, onClose]);

  if (!options) return null;

  const {
    title,
    description,
    content,
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
    variant = 'default',
    size = 'sm',
    closeOnBackdrop = true,
  } = options;

  const v = iconByVariant[variant];

  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cn(
            'fixed inset-0 z-50 min-h-dvh bg-black/50 backdrop-blur-sm transition-all duration-200',
            'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
            'supports-[-webkit-touch-callout:none]:absolute'
          )}
        />
        <Dialog.Popup
          className={cn(
            'fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2',
            'w-full max-w-[calc(100vw-3rem)] rounded-xl bg-white p-6 shadow-2xl',
            'outline outline-1 outline-slate-200 dark:outline-slate-700 dark:bg-slate-900',
            'transition-all duration-200',
            'data-[starting-style]:opacity-0 data-[starting-style]:scale-95',
            'data-[ending-style]:opacity-0 data-[ending-style]:scale-95',
            size === 'sm' && 'max-w-sm',
            size === 'md' && 'max-w-md',
            size === 'lg' && 'max-w-2xl',
            size === 'fullscreen' && 'h-full w-full max-w-none rounded-none top-0 left-0 -translate-x-0 -translate-y-0'
          )}
        >
          {content ? (
            <div className="w-full">
              {typeof content === 'function' ? content({ close: onClose }) : content}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 text-center">
              <div className={clsx('p-3 rounded-full', v.bg)}>
                <span className={clsx('material-symbols-outlined text-3xl', v.color)}>
                  {v.icon}
                </span>
              </div>

              <div>
                {title && (
                  <Dialog.Title className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                    {title}
                  </Dialog.Title>
                )}
                {description && (
                  <Dialog.Description className="text-sm text-slate-500 dark:text-slate-400">
                    {description}
                  </Dialog.Description>
                )}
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
                    'flex-1 px-4 py-2.5 text-sm font-bold text-white rounded-lg transition-colors shadow-sm',
                    variant === 'danger' && 'bg-red-600 hover:bg-red-700',
                    variant === 'info' && 'bg-blue-600 hover:bg-blue-700',
                    variant === 'default' && 'bg-slate-700 hover:bg-slate-800'
                  )}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          )}
          
          {!closeOnBackdrop && (
            <Dialog.Close
              className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-md border-0 bg-transparent text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close"
              onClick={handleCancel}
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </Dialog.Close>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  content?: React.ReactNode | ((api: { close: () => void }) => React.ReactNode);
  confirmText?: string;
  cancelText?: string;
  variant?: ModalVariant;
  size?: ModalSize;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  closeOnBackdrop?: boolean;
  children?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  content,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'default',
  size = 'sm',
  onConfirm,
  onCancel,
  closeOnBackdrop = true,
  children,
}) => {
  const handleConfirm = useCallback(async () => {
    try {
      await onConfirm?.();
    } finally {
      onOpenChange(false);
    }
  }, [onConfirm, onOpenChange]);

  const handleCancel = useCallback(() => {
    onCancel?.();
    onOpenChange(false);
  }, [onCancel, onOpenChange]);

  const iconByVariant: Record<ModalVariant, { icon: string; bg: string; color: string }> = {
    danger: { icon: 'warning', bg: 'bg-red-50 dark:bg-red-900/20', color: 'text-red-600 dark:text-red-400' },
    info: { icon: 'info', bg: 'bg-blue-50 dark:bg-blue-900/20', color: 'text-blue-600 dark:text-blue-400' },
    default: { icon: 'help', bg: 'bg-slate-100 dark:bg-slate-800', color: 'text-slate-600 dark:text-slate-400' },
  };

  const v = iconByVariant[variant];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cn(
            'fixed inset-0 z-50 min-h-dvh bg-black/50 backdrop-blur-sm transition-all duration-200',
            'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
            'supports-[-webkit-touch-callout:none]:absolute'
          )}
        />
        <Dialog.Popup
          className={cn(
            'fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2',
            'w-full max-w-[calc(100vw-3rem)] rounded-xl bg-white p-6 shadow-2xl',
            'outline outline-1 outline-slate-200 dark:outline-slate-700 dark:bg-slate-900',
            'transition-all duration-200',
            'data-[starting-style]:opacity-0 data-[starting-style]:scale-95',
            'data-[ending-style]:opacity-0 data-[ending-style]:scale-95',
            size === 'sm' && 'max-w-sm',
            size === 'md' && 'max-w-md',
            size === 'lg' && 'max-w-2xl',
            size === 'fullscreen' && 'h-full w-full max-w-none rounded-none top-0 left-0 -translate-x-0 -translate-y-0'
          )}
        >
          {children || content ? (
            <div className="w-full">
              {children || (typeof content === 'function' ? content({ close: () => onOpenChange(false) }) : content)}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 text-center">
              <div className={clsx('p-3 rounded-full', v.bg)}>
                <span className={clsx('material-symbols-outlined text-3xl', v.color)}>
                  {v.icon}
                </span>
              </div>

              <div>
                {title && (
                  <Dialog.Title className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                    {title}
                  </Dialog.Title>
                )}
                {description && (
                  <Dialog.Description className="text-sm text-slate-500 dark:text-slate-400">
                    {description}
                  </Dialog.Description>
                )}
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
                    'flex-1 px-4 py-2.5 text-sm font-bold text-white rounded-lg transition-colors shadow-sm',
                    variant === 'danger' && 'bg-red-600 hover:bg-red-700',
                    variant === 'info' && 'bg-blue-600 hover:bg-blue-700',
                    variant === 'default' && 'bg-slate-700 hover:bg-slate-800'
                  )}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          )}
          
          {!closeOnBackdrop && (
            <Dialog.Close
              className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-md border-0 bg-transparent text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close"
              onClick={handleCancel}
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </Dialog.Close>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ModalProvider;
