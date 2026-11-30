import { useEffect, useRef } from 'react'
import { deferVisualClass } from './deferVisualClass'

export type Density = 'comfortable' | 'compact'

type Props = {
  density: Density
  onChange: (density: Density) => void
}

const OPTIONS: { id: Density; label: string }[] = [
  { id: 'comfortable', label: 'Comfortable' },
  { id: 'compact', label: 'Compact' },
]

export function DensitySwitch({ density, onChange }: Props) {
  return (
    <div className="density-switch" role="group" aria-label="Density">
      {OPTIONS.map((option) => (
        <DensityButton
          key={option.id}
          option={option}
          selected={density === option.id}
          onSelect={onChange}
        />
      ))}
    </div>
  )
}

type ButtonProps = {
  option: (typeof OPTIONS)[number]
  selected: boolean
  onSelect: (density: Density) => void
}

function DensityButton({ option, selected, onSelect }: ButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    return deferVisualClass(ref.current, 'is-active', selected)
  }, [selected])

  return (
    <button
      ref={ref}
      type="button"
      className="density-btn"
      data-testid={`density-${option.id}`}
      aria-pressed={selected}
      onClick={() => onSelect(option.id)}
    >
      {option.label}
    </button>
  )
}
