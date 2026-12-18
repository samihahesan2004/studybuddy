import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import { getRelationship } from '@/features/friends/api/actions'
import FriendButton from '@/features/friends/components/FriendButton'
import BlockButton from '@/features/friends/components/BlockButton'
import { getBlockedIds } from '@/features/friends/api/blocks'
import {
  PARTNER_NEEDS_OPTIONS,
  TALKING_ZONES,
  STUDY_SPOT_OPTIONS,
  NOISE_OPTIONS,
  SESSION_LENGTH_OPTIONS,
  NIGHT_OWL_ZONES,
  SETUP_OPTIONS,
  DEADLINE_ZONES,
  PROMPTS,
  optionLabel,
  zoneLabel,
} from '@/lib/profileOptions'

const display = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-display' })
const body = Manrope({ subsets: ['latin'], variable: '--font-body' })

const card = 'rounded-sm border border-[#2A3440] bg-[#1D2733] p-5'
const heading = 'font-[family-name:var(--font-display)] text-sm font-bold tracking-wide text-[#EDEAE0]'

function Tile({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div className="rounded-sm border border-[#2A3440] bg-[#171F26] p-3">
      <p className="text-xs uppercase tracking-wider text-[#F4C744]">{label}</p>
      <p className="mt-1.5 text-sm leading-snug text-[#EDEAE0]">{value}</p>
    </div>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-[#2A3440] bg-[#171F26] px-3 py-1 text-sm text-[#EDEAE0]">
      {children}
    </span>
  )
}

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  if (user.id === id) redirect('/profile')
  if ((await getBlockedIds()).includes(id)) notFound()

  const { data: cardData } = await supabase
    .from('profile_cards')
    .select('id, name, avatar_url')
    .eq('id', id)
    .maybeSingle()

  if (!cardData) notFound()

  const { data: p } = await supabase
    .from('profiles')
    .select(
      'id, name, avatar_url, bio_long, verified, degree_type, degree, major, year_number, courses, study_partner_needs, talking_while_studying, study_spot, study_spot_other, study_noise, study_noise_other, spotify_url, session_length, night_owl_score, setup_organisation, setup_photo_url, deadline_start_score, prompt_answers'
    )
    .eq('id', id)
    .maybeSingle()

  const friendship = await getRelationship(id)

  if (!p) {
    return (
      <div
        className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-12 lg:px-16`}
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
        }}
      >
        <div className="mx-auto max-w-4xl">
          <Link href="/people" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
            &larr; Back
          </Link>
          <div className={`${card} mt-6 sm:p-7`}>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              {cardData.avatar_url ? (
                <img src={cardData.avatar_url} alt={cardData.name} className="h-24 w-24 shrink-0 rounded-full border-2 border-[#F4C744] object-cover" />
              ) : (
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#F4C744] bg-[#232D38] text-3xl text-[#EDEAE0]">
                  {cardData.name.charAt(0).toUpperCase() || '?'}
                </div>
              )}
              <div>
                <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[#EDEAE0]">
                  {cardData.name}
                </h1>
                <p className="mt-1 text-[#8FA0B3]">This profile is private.</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#2A3440] pt-5">
              <FriendButton
                otherId={cardData.id}
                otherName={cardData.name}
                friendship={friendship}
                currentUserId={user.id}
              />
              <BlockButton otherId={cardData.id} otherName={cardData.name} />
            </div>
          </div>
        </div>
      </div>
    )
  }
  const detail = [p.degree, p.major, p.year_number ? `Year ${p.year_number}` : null].filter(Boolean).join(' · ')
  const courses = (p.courses ?? []) as string[]
  const needs = (Array.isArray(p.study_partner_needs) ? p.study_partner_needs : []) as string[]
  const noise = (p.study_noise ?? []) as string[]
  const answers = Object.entries((p.prompt_answers ?? {}) as Record<string, string>).filter(
    ([key, v]) => v && PROMPTS.some((x) => x.key === key)
  )

  const spot = p.study_spot === 'other' ? p.study_spot_other : optionLabel(STUDY_SPOT_OPTIONS, p.study_spot)
  const tiles = [
    { label: 'Talking', value: zoneLabel(TALKING_ZONES, p.talking_while_studying) },
    { label: 'Session length', value: optionLabel(SESSION_LENGTH_OPTIONS, p.session_length) },
    { label: 'Study spot', value: spot },
    { label: 'Clock', value: zoneLabel(NIGHT_OWL_ZONES, p.night_owl_score) },
    { label: 'Setup', value: optionLabel(SETUP_OPTIONS, p.setup_organisation) },
    { label: 'Starts studying', value: zoneLabel(DEADLINE_ZONES, p.deadline_start_score) },
  ].filter((t) => t.value)

  const noiseLabels = noise.map((v) =>
    v === 'other' && p.study_noise_other ? p.study_noise_other : optionLabel(NOISE_OPTIONS, v)
  )
  const hasPlaylist = !!p.spotify_url && p.spotify_url.startsWith('https://')

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-12 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-4xl">
        <Link href="/groups" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
          &larr; Back
        </Link>

        <div className={`${card} mt-6 sm:p-7`}>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            {p.avatar_url ? (
              <img src={p.avatar_url} alt={p.name} className="h-24 w-24 shrink-0 rounded-full border-2 border-[#F4C744] object-cover" />
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#F4C744] bg-[#232D38] text-3xl text-[#EDEAE0]">
                {p.name.charAt(0).toUpperCase() || '?'}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[#EDEAE0]">
                {p.name}
                {p.verified && (
                  <span className="ml-3 rounded-sm bg-[#7FC79A]/15 px-2 py-0.5 align-middle text-xs font-normal text-[#7FC79A]">
                    Verified
                  </span>
                )}
              </h1>
              {detail && <p className="mt-1 text-[#8FA0B3]">{detail}</p>}
              {p.bio_long && <p className="mt-4 text-lg text-[#EDEAE0]">{p.bio_long}</p>}
              {courses.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {courses.map((c) => (
                    <span
                      key={c}
                      className="rounded-sm bg-[#F4C744]/10 px-2.5 py-1 text-sm text-[#F4C744]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#2A3440] pt-5">
            <FriendButton
              otherId={p.id}
              otherName={p.name}
              friendship={friendship}
              currentUserId={user.id}
            />
            <BlockButton otherId={p.id} otherName={p.name} />
          </div>
        </div>

        {tiles.length > 0 && (
          <div className="mt-6">
            <h2 className={`${heading} mb-3`}>How I study</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {tiles.map((t) => (
                <Tile key={t.label} label={t.label} value={t.value} />
              ))}
            </div>
          </div>
        )}

        {(needs.length > 0 || noiseLabels.length > 0 || hasPlaylist || p.setup_photo_url) && (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {needs.length > 0 && (
              <div className={card}>
                <h2 className={heading}>I want in a study partner</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {needs.map((v) => (
                    <Chip key={v}>{optionLabel(PARTNER_NEEDS_OPTIONS, v)}</Chip>
                  ))}
                </div>
              </div>
            )}

            {(noiseLabels.length > 0 || hasPlaylist) && (
              <div className={card}>
                <h2 className={heading}>Study soundtrack</h2>
                {noiseLabels.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {noiseLabels.map((l) => (
                      <Chip key={l}>{l}</Chip>
                    ))}
                  </div>
                )}
                {hasPlaylist && (
                  <a
                    href={p.spotify_url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm text-[#F4C744] underline decoration-[#F4C744]/40 underline-offset-4"
                  >
                    Open their playlist
                  </a>
                )}
              </div>
            )}

            {p.setup_photo_url && (
              <div className={`${card} flex items-center gap-4`}>
                <img
                  src={p.setup_photo_url}
                  alt="Study corner"
                  className="h-36 w-36 shrink-0 rounded-sm border border-[#2A3440] object-cover"
                />
                <div>
                  <h2 className={heading}>Study corner</h2>
                  <p className="mt-1 text-sm text-[#8FA0B3]">Where the magic happens.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {answers.length > 0 && (
          <div className="mt-6">
            <h2 className={`${heading} mb-3`}>A bit more about me</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {answers.map(([key, answer]) => {
                const prompt = PROMPTS.find((x) => x.key === key)
                return (
                  <div
                    key={key}
                    className={`${card} ${prompt?.long ? 'md:col-span-2' : ''}`}
                  >
                    <p className="text-xs uppercase tracking-wider text-[#8FA0B3]">{prompt?.label}</p>
                    <p className="mt-2 text-[#EDEAE0]">{answer}</p>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
