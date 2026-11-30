import { useState, type ReactNode } from 'react'

type Placement = 'top' | 'bottom'

type Props = {
  label: string
  placement?: Placement
  children: ReactNode
}

export function Tooltip({ label, placement = 'top', children }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <span
      className="tooltip-anchor"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span role="tooltip" className={`tooltip tooltip-${placement}`}>
          {label}
        </span>
      )}
    </span>
  )
}
