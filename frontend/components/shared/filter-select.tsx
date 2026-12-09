'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

export type SelectOption = { label: string; value: string }

export function toOptions(values: readonly string[]): SelectOption[] {
  return values.map((value) => ({ label: value, value }))
}

type FilterSelectProps = {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  label: string
  id?: string
  className?: string
}

export function FilterSelect({ value, onChange, options, label, id, className }: FilterSelectProps) {
  return (
    <Select items={options} value={value} onValueChange={(next) => next !== null && onChange(String(next))}>
      <SelectTrigger id={id} aria-label={label} className={cn('h-9 w-full bg-card', className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
