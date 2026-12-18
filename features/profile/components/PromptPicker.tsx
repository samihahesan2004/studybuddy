'use client'

import { useState } from 'react'

type Prompt = {
  key: string
  label: string
  long?: boolean
}

type PromptPickerProps = {
  prompts: Prompt[]
  answers: Record<string, string>
  onChange: (answers: Record<string, string>) => void
  recommendedMin?: number
}

export function PromptPicker({ prompts, answers, onChange, recommendedMin = 2 }: PromptPickerProps) {
  const [activeKeys, setActiveKeys] = useState<string[]>(Object.keys(answers))

  function activate(key: string) {
    if (!activeKeys.includes(key)) setActiveKeys([...activeKeys, key])
  }

  function removeAnswer(key: string) {
    setActiveKeys(activeKeys.filter((k) => k !== key))
    const next = { ...answers }
    delete next[key]
    onChange(next)
  }

  function setAnswer(key: string, value: string) {
    onChange({ ...answers, [key]: value })
  }

  const filledCount = Object.values(answers).filter((v) => v && v.trim().length > 0).length

  return (
    <div className="space-y-4">
      <p className="text-xs text-[#6B6152]">
        fill in as many or as few as you want, we&apos;d recommend at least {recommendedMin}
      </p>

      <div className="flex items-center gap-1.5 text-xs">
        <span className={filledCount >= recommendedMin ? 'text-[#3F7D53]' : 'text-[#9B8F72]'}>
          {filledCount} filled
        </span>
        {filledCount >= recommendedMin && <span className="text-[#3F7D53]">✓</span>}
      </div>

      <div className="space-y-3">
        {prompts.map((prompt) => {
          const isActive = activeKeys.includes(prompt.key)
          return (
            <div key={prompt.key}>
              {!isActive ? (
                <button
                  type="button"
                  onClick={() => activate(prompt.key)}
                  className="w-full rounded-sm border border-[#D8CCAE] p-3 text-left transition hover:border-[#9B8F72]"
                >
                  <span className="text-sm text-[#171F26]">{prompt.label}</span>
                </button>
              ) : (
                <div className="space-y-2 rounded-sm border border-[#C1432E] bg-[#C1432E]/5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#171F26]">{prompt.label}</span>
                    <button
                      type="button"
                      onClick={() => removeAnswer(prompt.key)}
                      className="text-xs text-[#9B8F72] hover:text-[#171F26]"
                    >
                      remove
                    </button>
                  </div>
                  {prompt.long ? (
                    <textarea
                      value={answers[prompt.key] ?? ''}
                      onChange={(e) => setAnswer(prompt.key, e.target.value)}
                      rows={3}
                      className="w-full resize-none border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2 text-sm text-[#171F26] outline-none focus:border-[#C1432E]"
                    />
                  ) : (
                    <input
                      type="text"
                      value={answers[prompt.key] ?? ''}
                      maxLength={80}
                      onChange={(e) => setAnswer(prompt.key, e.target.value)}
                      className="w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2 text-sm text-[#171F26] outline-none focus:border-[#C1432E]"
                    />
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}