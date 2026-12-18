type OnboardingProgressProps = {
  currentStep: number
  totalSteps: number
  dark?: boolean
}

export function OnboardingProgress({ currentStep, totalSteps, dark = false }: OnboardingProgressProps) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
        <div
          key={step}
          className={`h-1 flex-1 rounded-full transition ${
            step <= currentStep
              ? dark
                ? 'bg-[#F4C744]'
                : 'bg-[#C1432E]'
              : dark
              ? 'bg-[#EDEAE0]/15'
              : 'bg-[#E4DAC3]'
          }`}
        />
      ))}
    </div>
  )
}