'use client';

import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { Radio } from '@base-ui/react/radio';
import { Field } from '@base-ui/react/field';
import { Fieldset } from '@base-ui/react/fieldset';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface RadioGroupProps {
  options: RadioOption[];
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  description?: string;
  error?: string;
  className?: string;
  direction?: 'horizontal' | 'vertical';
  required?: boolean;
  disabled?: boolean;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ options, name, value, defaultValue, onValueChange, label, description, error, className, direction = 'vertical', required, disabled }, _ref) => {
    return (
      <Field.Root name={name} invalid={!!error} className={cn('flex flex-col gap-1.5', className)}>
        <Fieldset.Root
          render={
            <BaseRadioGroup
              value={value}
              defaultValue={defaultValue}
              onValueChange={(val) => onValueChange?.(val as string)}
              className={cn(
                'flex gap-4',
                direction === 'vertical' ? 'flex-col' : 'flex-row flex-wrap'
              )}
              disabled={disabled}
            />
          }
        >
          {label && (
            <Fieldset.Legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {label}
              {required && <span className="text-red-500 ml-0.5">*</span>}
            </Fieldset.Legend>
          )}
          {options.map((option) => (
            <Field.Item key={option.value}>
              <Field.Label
                className={cn(
                  'flex items-center gap-2 cursor-pointer',
                  option.disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                <Radio.Root
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    'w-5 h-5 rounded-full border-2 transition-colors flex items-center justify-center',
                    'border-slate-300 dark:border-slate-600',
                    'data-[checked]:border-primary',
                    'focus:outline-none focus:ring-2 focus:ring-primary/50',
                    error && 'border-red-500'
                  )}
                >
                  <Radio.Indicator className="w-2.5 h-2.5 rounded-full bg-primary" />
                </Radio.Root>
                <span className="text-sm text-slate-700 dark:text-slate-200 select-none">
                  {option.label}
                </span>
              </Field.Label>
            </Field.Item>
          ))}
        </Fieldset.Root>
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
);

RadioGroup.displayName = 'RadioGroup';