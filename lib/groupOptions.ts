export const TALKING_LEVELS = [
  { value: 1, label: 'Silent' },
  { value: 2, label: 'Work talk only' },
  { value: 3, label: 'Work talk plus the odd vent' },
  { value: 4, label: 'Chatty but productive' },
  { value: 5, label: 'Half study, half hangout' },
]

export const SESSION_LENGTHS = [
  { value: '25min', label: '25 min' },
  { value: '45min', label: '45 min' },
  { value: '90min', label: '90 min' },
  { value: '2hours', label: '2 hours or more' },
]

export const GROUP_VIBES = [
  { value: 'serious', label: 'Serious grind' },
  { value: 'focused_friendly', label: 'Focused but friendly' },
  { value: 'chill', label: 'Chill, mostly a hangout' },
]

export function labelFor(
  options: { value: string | number; label: string }[],
  value: string | number | null | undefined
) {
  return options.find((o) => o.value === value)?.label ?? null
}
