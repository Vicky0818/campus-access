// Simple pictograms in the style of campus wayfinding signs.
// Inline SVG: no image files to download, they work offline and take the text colour (currentColor).
// aria-hidden: the icons are decoration; the text next to them carries the meaning.

function Icon({ children, size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

// Category: Blocked route (a striped barrier)
export function BarrierIcon(props) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="8" width="19" height="6" rx="1" />
      <path d="M7 8 3.5 14M12.5 8 9 14M18 8l-3.5 6M5 14v6M19 14v6" />
    </Icon>
  )
}

// Category: Damaged surface (a path with a crack)
export function SurfaceIcon(props) {
  return (
    <Icon {...props}>
      <path d="M3 20 8 4M21 20 16 4" />
      <path d="m12 6-1.5 4 3 2-2 3 1 4" />
    </Icon>
  )
}

// Category: Other access barrier (information sign)
export function InfoIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.01" />
    </Icon>
  )
}

export function AlertIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3 2 20h20L12 3Z" />
      <path d="M12 10v4M12 17v.01" />
    </Icon>
  )
}

export function CheckIcon(props) {
  return (
    <Icon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </Icon>
  )
}

export function PinIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z" />
      <circle cx="12" cy="9" r="2.5" />
    </Icon>
  )
}

export function CameraIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.5" />
    </Icon>
  )
}

export function LocateIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </Icon>
  )
}

export function ListIcon(props) {
  return (
    <Icon {...props}>
      <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
    </Icon>
  )
}

export function PlusIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  )
}

export function PencilIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />
    </Icon>
  )
}

// Choose the pictogram for a record category.
export function CategoryIcon({ category, ...props }) {
  if (category === 'Blocked route') return <BarrierIcon {...props} />
  if (category === 'Damaged surface') return <SurfaceIcon {...props} />
  return <InfoIcon {...props} />
}
