'use client'

type Option = {
  value: string
  label: string
  sub?: string
}

type SelectCardProps = {
  options: Option[]
  selected: string | null
  onSelect: (value: string) => void
  columns?: 2 | 3
}

export function SelectCard({ options, selected, onSelect, columns = 2 }: SelectCardProps) {
  return (
    <div className={`grid gap-3 ${columns === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onSelect(opt.value)}
          className={`rounded-sm border p-4 text-left transition ${
            selected === opt.value
              ? 'border-[#C1432E] bg-[#C1432E]/5'
              : 'border-[#D8CCAE] hover:border-[#9B8F72]'
          }`}
        >
          <div className="text-base text-[#171F26]">{opt.label}</div>
          {opt.sub && <div className="mt-1 text-sm text-[#9B8F72]">{opt.sub}</div>}
        </button>
      ))}
    </div>
  )
}