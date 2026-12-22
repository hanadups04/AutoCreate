import type { SelectHTMLAttributes } from 'react'
import { cx } from '../../lib'

export interface Option {
  value: string
  label: string
  disabled?: boolean
}

interface Props extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  options: Option[]
  placeholder?: string
  onChange(value: string): void
}

export function Select({ options, placeholder, onChange, className, value, ...rest }: Props) {
  return (
    <select
      {...rest}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      className={cx(
        'h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-text',
        'focus:border-accent focus:outline-none disabled:opacity-50',
        className
      )}
    >
      {placeholder !== undefined && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

export const inputClass =
  'h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-text placeholder:text-muted/60 focus:border-accent focus:outline-none disabled:opacity-50'
