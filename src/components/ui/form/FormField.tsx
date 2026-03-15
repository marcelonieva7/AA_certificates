'use client';

import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  error?: string;
  description?: string;
  required?: boolean;
  name?: string;
  htmlFor?: string;
}

/**
 * Generic wrapper around Base UI's Field component.
 *
 * This component exists for particular use cases where you need to wrap
 * a custom element that doesn't have its own integrated form component.
 *
 * **NOTE:** The main form components (Input, Select, Textarea, NumberInput,
 * Checkbox, Switch, RadioGroup, SearchableSelect) already internally integrate
 * Base UI's Field and natively provide label, description, and error.
 * Use this component only when you need to wrap a custom component or third-party input.
 *
 * @example
 * // For simple inputs, use Input directly:
 * <Input label="Name" name="name" error="Required" />
 *
 * // For special cases, use FormField:
 * <FormField label="Custom Input" error={error}>
 *   <CustomInput />
 * </FormField>
 */
export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  ({ label, error, description, required, name, children, className, ...props }, ref) => {
    return (
      <Field.Root name={name} invalid={!!error} className={cn('flex flex-col gap-1.5', className)} ref={ref} {...props}>
        {label && (
          <Field.Label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
            {required && <span className="text-red-500 ml-0.5">*</span>}
          </Field.Label>
        )}
        {children}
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

FormField.displayName = 'FormField';