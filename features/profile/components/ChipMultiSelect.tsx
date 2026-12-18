'use client'

import { useState } from 'react'

type Option = {
  value: string
  label: string
}

type ChipMultiSelectProps = {
  options: Option[]
  selected: string[]
  onChange: (values: string[]) => void
  otherValue?: string
  onOtherChange?: (value: string) => void
  otherPlaceholder?: string
}

export function ChipMultiSelect({
  options,
  selected,
  onChange,
  otherValue,
  onOtherChange,
  otherPlaceholder = 'Type your own...',
}: ChipMultiSelectProps) {
  const [showOtherInput, setShowOtherInput] = useState(!!otherValue)

  function toggle(value: string) {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value))
    } else {
      onChange([...selected, value])
    }
  }

  function handleOtherClick() {
    setShowOtherInput(true)
    if (!selected.includes('other')) {
      onChange([...selected, 'other'])
    }
  }

  const isOther = (value: string) => value.toLowerCase() === 'other'

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2.5">
        {options.map((opt) => {
          const other = isOther(opt.value)
          const active = selected.includes(opt.value)
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => (other ? handleOtherClick() : toggle(opt.value))}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                active
                  ? 'border-[#C1432E] bg-[#C1432E]/5 text-[#171F26]'
                  : 'border-[#D8CCAE] text-[#6B6152] hover:border-[#9B8F72]'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {showOtherInput && onOtherChange && (
        <input
          type="text"
          value={otherValue ?? ''}
          onChange={(e) => onOtherChange(e.target.value)}
          placeholder={otherPlaceholder}
          className="w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
        />
      )}
    </div>
  )
}