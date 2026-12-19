import { Space_Mono, Manrope } from 'next/font/google'
import { getProfile } from '@/features/profile/api/actions'
import { EssentialsStep } from '@/features/profile/components/EssentialsStep'
import { StudyHabitsStep } from '@/features/profile/components/StudyHabitsStep'
import { VibeStep } from '@/features/profile/components/VibeStep'
import { PromptStep } from '@/features/profile/components/PromptStep'
import { ShowYourselfStep } from '@/features/profile/components/ShowYourselfStep'
import { OnboardingProgress } from '@/features/profile/components/OnboardingProgress'

const display = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

const TOTAL_STEPS = 5

const STEP_COPY: Record<number, { eyebrow: string; heading: string; sub: string; stamp: string }> = {
  1: {
    eyebrow: 'STUDYBUDDY · STEP 1 OF 5',
    heading: 'Who are you, academically speaking.',
    sub: "Courses, year, degree. This is what we match you on, so it's worth getting right.",
    stamp: 'THE\nBASICS',
  },
  2: {
    eyebrow: 'STUDYBUDDY · STEP 2 OF 5',
    heading: 'How do you actually like to study.',
    sub: 'Group or solo, chatty or silent. Tell us so we don\u2019t pair you with your opposite.',
    stamp: 'YOUR\nSTYLE',
  },
  3: {
    eyebrow: 'STUDYBUDDY · STEP 3 OF 5',
    heading: 'Your study personality.',
    sub: 'Spot, noise, night owl or early bird. The stuff that makes you, you.',
    stamp: 'THE\nVIBE',
  },
  4: {
    eyebrow: 'STUDYBUDDY · STEP 4 OF 5',
    heading: 'Give us something to talk about.',
    sub: 'Pick a couple of prompts and answer honestly. This is what shows up on your card.',
    stamp: 'YOUR\nBUSINESS',
  },
  5: {
    eyebrow: 'STUDYBUDDY · STEP 5 OF 5',
    heading: 'Almost there.',
    sub: 'A bio and a photo, and you\u2019re fully set up.',
    stamp: 'ALMOST\nDONE',
  },
}

export default async function OnboardingStepPage({
  params,
}: {
  params: Promise<{ step: string }>
}) {
  const { step } = await params
  const stepNumber = Number(step)

  const { data: profile } = await getProfile()
  const copy = STEP_COPY[stepNumber] ?? STEP_COPY[1]

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] relative min-h-[calc(100vh-65px)] overflow-hidden bg-[#171F26] px-6 py-16 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-5xl">
        <p className="font-[family-name:var(--font-display)] text-sm tracking-[0.2em] text-[#F4C744]">
          {copy.eyebrow}
        </p>
        <h1 className="mt-6 max-w-3xl font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.1] text-[#EDEAE0] sm:text-5xl">
          {copy.heading}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#8FA0B3]">
          {copy.sub}
        </p>

        <div className="mt-10 mb-8 max-w-md">
          <OnboardingProgress currentStep={stepNumber} totalSteps={TOTAL_STEPS} dark />
        </div>

        <div className="relative">
          <div
            className="absolute -top-9 right-2 flex h-20 w-20 rotate-[9deg] items-center justify-center rounded-full border-2 border-[#C1432E] text-center"
            style={{ opacity: 0.85 }}
          >
            <span className="whitespace-pre font-[family-name:var(--font-display)] text-[11px] font-bold leading-tight tracking-wide text-[#C1432E]">
              {copy.stamp}
            </span>
          </div>

          <div className="rounded-sm border border-[#E4DAC3] bg-[#FBF8F0] p-6 shadow-[0_1px_0_#E4DAC3] sm:p-10">
            {stepNumber === 1 && (
              <EssentialsStep
                initialCourses={profile?.courses ?? []}
                initialDegreeType={profile?.degree_type ?? null}
                initialYearNumber={profile?.year_number?.toString() ?? ''}
                initialDegree={profile?.degree ?? ''}
                initialMajor={profile?.major ?? ''}
              />
            )}

            {stepNumber === 2 && (
              <StudyHabitsStep
                initialPartnerNeeds={profile?.study_partner_needs ?? []}
                initialTalkingScore={profile?.talking_while_studying ?? 3}
              />
            )}

            {stepNumber === 3 && (
              <VibeStep
                initialStudySpot={profile?.study_spot ?? null}
                initialStudySpotOther={profile?.study_spot_other ?? ''}
                initialNoise={profile?.study_noise ?? []}
                initialNoiseOther={profile?.study_noise_other ?? ''}
                initialSpotifyUrl={profile?.spotify_url ?? ''}
                initialSessionLength={profile?.session_length ?? null}
                initialNightOwlScore={profile?.night_owl_score ?? 4}
                initialSetupOrganisation={profile?.setup_organisation ?? null}
                initialSetupPhotoUrl={profile?.setup_photo_url ?? ''}
                initialDeadlineScore={profile?.deadline_start_score ?? 3}
              />
            )}

            {stepNumber === 4 && (
              <PromptStep initialAnswers={profile?.prompt_answers ?? {}} />
            )}

            {stepNumber === 5 && (
              <ShowYourselfStep
                initialBio={profile?.bio_long ?? ''}
                initialAvatarUrl={profile?.avatar_url ?? ''}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}