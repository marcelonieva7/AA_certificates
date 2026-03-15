'use client';

import { useState, useMemo } from 'react';
import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SearchableSelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  name?: string;
  label?: string;
  description?: string;
}

export function SearchableSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  disabled,
  className,
  size = 'md',
  error,
  name,
  label,
  description,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const currentValue = value ?? defaultValue ?? '';
  const selectedOption = options.find((opt) => opt.value === currentValue);

  const filteredOptions = useMemo(() => {
    if (!search) return options;
    const lowerSearch = search.toLowerCase();
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(lowerSearch)
    );
  }, [options, search]);

  const sizeClasses = {
    sm: 'h-9 px-3 text-sm',
    md: 'h-11 px-3 text-base',
    lg: 'h-12 px-4 text-lg',
  };

  const handleSelect = (optionValue: string) => {
    onValueChange?.(optionValue);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <Field.Root name={name} invalid={!!error} className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <Field.Label className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </Field.Label>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            'flex items-center justify-between w-full rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'bg-white dark:bg-[#131d26] border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white',
            'placeholder:text-slate-400 dark:placeholder:text-slate-500',
            sizeClasses[size],
            error && 'border-red-500 focus:ring-red-500/50'
          )}
        >
          <span className={cn(!selectedOption && 'text-slate-400')}>
            {selectedOption?.label || placeholder}
          </span>
          <span className="material-symbols-outlined text-[20px] text-slate-400">
            expand_more
          </span>
        </button>

        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <div
              className={cn(
                'absolute z-50 w-full mt-1 rounded-lg shadow-lg bg-white dark:bg-[#1a2632] border border-slate-200 dark:border-slate-700',
                'outline-none py-1'
              )}
            >
              <div className="p-2 border-b border-slate-200 dark:border-slate-700">
                <div className="relative">
                  <span className="material-symbols-outlined text-[18px] text-slate-400 absolute left-2 top-1/2 -translate-y-1/2">
                    search
                  </span>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={searchPlaceholder}
                    className={cn(
                      'w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#131d26] text-slate-900 dark:text-white',
                      'pl-8 pr-3 py-2 text-sm',
                      'focus:outline-none focus:ring-2 focus:ring-primary/50'
                    )}
                    autoFocus
                  />
                </div>
              </div>
              <div className="max-h-[200px] overflow-y-auto">
                {filteredOptions.length === 0 ? (
                  <div className="px-3 py-4 text-sm text-slate-500 text-center">
                    No options found
                  </div>
                ) : (
                  filteredOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelect(option.value)}
                      disabled={option.disabled}
                      className={cn(
                        'relative flex items-center w-full h-10 px-3 text-sm cursor-default select-none',
                        'text-slate-700 dark:text-slate-200',
                        'hover:bg-primary/10 hover:text-primary',
                        'data-[highlighted]:bg-primary/10 data-[highlighted]:text-primary',
                        option.disabled && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      <span>{option.label}</span>
                      {option.value === currentValue && (
                        <span className="material-symbols-outlined text-[18px] text-primary absolute right-2">
                          check
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
      {description && !error && (
        <Field.Description className="text-xs text-slate-500 dark:text-slate-400">
          {description}
        </Field.Description>
      )}
      {error && (
        <Field.Error className="text-xs text-red-500 flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">error</span>
          {error}
        </Field.Error>
      )}
    </Field.Root>
  );
}