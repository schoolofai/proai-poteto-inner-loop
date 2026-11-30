export type Density = 'comfortable' | 'compact'

type Props = {
  density: Density
  onChange: (density: Density) => void
}

const OPTIONS: { id: Density; label: string }[] = [
  { id: 'comfortable', label: 'Comfortable' },
  { id: 'compact', label: 'Compact' },
]

export function DensityToggle({ density, onChange }: Props) {
  return (
    <div className="density-toggle" role="group" aria-label="Density">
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
  return (
    <button
      type="button"
      className={selected ? 'density-btn is-active' : 'density-btn'}
      data-testid={`density-${option.id}`}
      aria-pressed={selected}
      onClick={() => onSelect(option.id)}
    >
      {option.label}
    </button>
  )
}
