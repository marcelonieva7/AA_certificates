import clsx from 'clsx'
import { forwardRef } from 'react'

type ToggleSize = 'sm' | 'md' | 'lg'

export type ToggleProps =
  Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size'
  > & {
    label?: string
    size?: ToggleSize
  }

const SIZE_STYLES: Record<ToggleSize, {
  track: string
  thumb: string
  translate: string
  label: string
}> = {
  sm: {
    track: 'w-8 h-4',
    thumb: 'after:w-3 after:h-3 after:top-0.5 after:left-0.5',
    translate: 'peer-checked:after:translate-x-4',
    label: 'text-xs'
  },
  md: {
    track: 'w-11 h-6',
    thumb: 'after:w-5 after:h-5 after:top-0.5 after:left-0.5',
    translate: 'peer-checked:after:translate-x-full',
    label: 'text-sm'
  },
  lg: {
    track: 'w-14 h-7',
    thumb: 'after:w-6 after:h-6 after:top-0.5 after:left-0.5',
    translate: 'peer-checked:after:translate-x-7',
    label: 'text-md'
  },
} as const

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  (
    {
      label,
      size = 'md',
      disabled,
      className,
      ...inputProps
    },
    ref
  ) => {
    const styles = SIZE_STYLES[size]

    return (
      <label
        className={clsx(
          'inline-flex items-center gap-2 cursor-pointer select-none',
          disabled && 'opacity-60 cursor-not-allowed',
          className
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          className="sr-only peer"
          disabled={disabled}
          {...inputProps}
        />

        <div
          className={clsx(
            'relative rounded-full transition-colors',
            'bg-slate-200 dark:bg-slate-700',
            'peer-checked:bg-primary',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50',
            'after:content-[""] after:absolute after:rounded-full',
            'after:bg-white after:border after:border-slate-300',
            'after:transition-transform',
            styles.track,
            styles.thumb,
            styles.translate
          )}
        />
        {label && (
          <span className={clsx(
            "text-slate-700 dark:text-slate-300",
            styles.label
          )}>
            {label}
          </span>
        )}
      </label>
    )
  }
)

Toggle.displayName = 'Toggle'
