'use client'

type LabeledSliderProps = {
  zones: string[]
  value: number
  onChange: (value: number) => void
}

export function LabeledSlider({ zones, value, onChange }: LabeledSliderProps) {
  const max = zones.length
  const currentLabel = zones[Math.max(0, Math.min(value - 1, max - 1))]

  return (
    <div className="space-y-4">
      <div className="text-center">
        <span className="inline-block rounded-full border border-[#C1432E] bg-[#C1432E]/5 px-4 py-2 text-sm text-[#171F26]">
          {currentLabel}
        </span>
      </div>

      <input
        type="range"
        min={1}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#C1432E]"
      />
    </div>
  )
}