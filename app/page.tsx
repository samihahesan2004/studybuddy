import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'

const display = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

const courseTags = ['COMP9517', 'MATH1131', 'MTRN2500', 'PSYC1001', 'ENGG1000', 'FINS1613']

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] relative min-h-[calc(100vh-65px)] overflow-hidden bg-[#171F26]`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      {courseTags.map((tag, i) => (
        <span
          key={tag}
          className="absolute select-none font-[family-name:var(--font-display)] text-xs tracking-wider text-[#EDEAE0]"
          style={{
            opacity: 0.12,
            top: `${8 + i * 15}%`,
            left: i % 2 === 0 ? `${6 + i * 4}%` : undefined,
            right: i % 2 !== 0 ? `${5 + i * 3}%` : undefined,
            transform: `rotate(${i % 2 === 0 ? -6 : 5}deg)`,
          }}
        >
          {tag}
        </span>
      ))}

      <div className="relative z-10 flex min-h-[calc(100vh-65px)] flex-col items-center justify-center px-6 text-center">
        <div className="relative inline-flex h-16 w-16 rotate-[-6deg] items-center justify-center rounded-full border-2 border-[#F4C744]">
          <span className="font-[family-name:var(--font-display)] text-[9px] font-bold leading-tight tracking-wide text-[#F4C744]">
            MEMBER
            <br />
            CARD
          </span>
        </div>

        <p className="mt-6 font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#F4C744]">
          STUDYBUDDY · SYDNEY, NSW
        </p>

        <h1 className="mt-5 max-w-xl font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.15] text-[#EDEAE0] sm:text-5xl">
          Cramming alone is a crime against yourself.
        </h1>

        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#8FA0B3]">
          Match with study groups by course code, swap notes, and actually
          show up to the library this time.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login?mode=signup"
            className="rounded-sm bg-[#F4C744] px-6 py-3 text-sm font-medium tracking-wide text-[#171F26] transition hover:bg-[#f0bc2c]"
          >
            Sign up
          </Link>
          <Link
            href="/login"
            className="rounded-sm border border-[#3A4552] px-6 py-3 text-sm font-medium tracking-wide text-[#EDEAE0] transition hover:border-[#EDEAE0]"
          >
            Log in
          </Link>
        </div>

        <p className="absolute bottom-8 font-[family-name:var(--font-display)] text-[11px] tracking-widest text-[#4A5566]">
          NO. 000 · BUILT BY A STUDENT WHO IS ALSO DROWNING
        </p>
      </div>
    </div>
  )
}