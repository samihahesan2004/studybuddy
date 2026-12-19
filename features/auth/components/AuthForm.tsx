'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { signUp, logIn } from '@/features/auth/api/actions'
import { resetPassword } from '@/features/auth/api/reset-password'

const display = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

const courseTags = ['COMP9517', 'MATH1131', 'MTRN2500', 'PSYC1001', 'ENGG1000']

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a20.3 20.3 0 0 1 4.22-5.19M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a20.3 20.3 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

function CheckIcon({ met }: { met: boolean }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      {met ? <path d="M20 6 9 17l-5-5" /> : <path d="M18 6 6 18M6 6l12 12" />}
    </svg>
  )
}

function getAge(dob: string): number | null {
  if (!dob) return null
  const birth = new Date(dob)
  if (isNaN(birth.getTime())) return null
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
  { label: 'One special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

export default function AuthForm() {
  const searchParams = useSearchParams()
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login'
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(initialMode)
  const [error, setError] = useState<string | null>(null)
  const [resetSent, setResetSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [dob, setDob] = useState('')

  const age = getAge(dob)
  const passwordChecks = passwordRules.map((r) => ({ ...r, met: r.test(password) }))
  const passwordValid = passwordChecks.every((c) => c.met)
  const passwordsMatch = password.length > 0 && password === confirmPassword

  async function handleSubmit(formData: FormData) {
    setError(null)

    if (mode === 'signup') {
      if (age === null) {
        setError('Enter your date of birth.')
        return
      }
      if (age < 18) {
        setError('You need to be 18 or older to join StudyBuddy.')
        return
      }
      if (!passwordValid) {
        setError('Your password needs to meet all the requirements below.')
        return
      }
      if (!passwordsMatch) {
        setError("Your passwords don't match.")
        return
      }
    }

    setLoading(true)

    if (mode === 'reset') {
      const result = await resetPassword(formData)
      setLoading(false)
      if (result?.error) {
        setError(result.error)
      } else {
        setResetSent(true)
      }
      return
    }

    const action = mode === 'login' ? logIn : signUp
    const result = await action(formData)
    setLoading(false)
    if (result?.error) setError(result.error)
  }

  function switchMode(next: 'login' | 'signup' | 'reset') {
    setMode(next)
    setError(null)
    setResetSent(false)
    setPassword('')
    setConfirmPassword('')
  }

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] grid grid-cols-1 lg:grid-cols-2`}
    >
      <div
        className="relative hidden overflow-hidden bg-[#171F26] px-14 py-16 lg:flex lg:flex-col lg:justify-between"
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
              opacity: 0.14,
              top: `${14 + i * 16}%`,
              left: i % 2 === 0 ? `${62 + i * 3}%` : undefined,
              right: i % 2 !== 0 ? `${4 + i * 2}%` : undefined,
              transform: `rotate(${i % 2 === 0 ? -6 : 5}deg)`,
            }}
          >
            {tag}
          </span>
        ))}

        <div className="relative">
          <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#F4C744]">
            STUDYBUDDY · SYDNEY, NSW
          </p>
          <h1 className="mt-6 max-w-md font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.15] text-[#EDEAE0]">
            Cramming alone is a crime against yourself.
          </h1>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#8FA0B3]">
            Match with study groups by course code, swap notes, and actually
            show up to the library this time.
          </p>
        </div>

        <p className="relative font-[family-name:var(--font-display)] text-[11px] tracking-widest text-[#4A5566]">
          NO. 000 · BUILT BY A STUDENT WHO IS ALSO DROWNING
        </p>
      </div>

      <div className="flex items-center justify-center bg-[#F7F2E7] px-6 py-16 lg:px-14">
        <div className="relative w-full max-w-sm">
          <div
            className="absolute -top-8 right-2 flex h-16 w-16 rotate-[9deg] items-center justify-center rounded-full border-2 border-[#C1432E] text-center"
            style={{ opacity: 0.85 }}
          >
            <span className="font-[family-name:var(--font-display)] text-[9px] font-bold leading-tight tracking-wide text-[#C1432E]">
              {mode === 'login' ? 'WELCOME\nBACK' : mode === 'signup' ? 'NEW\nMEMBER' : 'CARD\nRESET'}
            </span>
          </div>

          <div className="rounded-sm border border-[#E4DAC3] bg-[#FBF8F0] p-8 shadow-[0_1px_0_#E4DAC3]">
            <p className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.2em] text-[#9B8F72]">
              MEMBER CARD
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#171F26]">
              {mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create your account' : 'Reset your password'}
            </h2>

            {mode === 'login' && searchParams.get('confirmed') && (
              <p className="mt-3 text-sm text-[#3F6B4A]">
                Email confirmed. Log in to get started.
              </p>
            )}

            {mode === 'reset' && resetSent ? (
              <div className="mt-6">
                <p className="text-sm text-[#3F4A3D]">
                  If that email has a card on file, a reset link is on its way.
                  Check your inbox.
                </p>
                <button
                  onClick={() => switchMode('login')}
                  className="mt-5 text-xs text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26]"
                >
                  Back to log in
                </button>
              </div>
            ) : (
              <>
                <form action={handleSubmit} className="mt-7 space-y-5">
                  {mode === 'signup' && (
                    <>
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-medium tracking-wide text-[#6B6152]">
                            First name
                          </label>
                          <input
                            name="firstName"
                            type="text"
                            required
                            className="mt-1.5 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2 text-[#171F26] outline-none focus:border-[#C1432E]"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs font-medium tracking-wide text-[#6B6152]">
                            Last name
                          </label>
                          <input
                            name="lastName"
                            type="text"
                            required
                            className="mt-1.5 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2 text-[#171F26] outline-none focus:border-[#C1432E]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium tracking-wide text-[#6B6152]">
                          Date of birth
                        </label>
                        <input
                          name="dob"
                          type="date"
                          required
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          max={new Date().toISOString().split('T')[0]}
                          className="mt-1.5 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2 text-[#171F26] outline-none focus:border-[#C1432E]"
                        />
                        {age !== null && age < 18 && (
                          <p className="mt-1 text-xs text-[#C1432E]">
                            You need to be 18 or older to join.
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#6B6152]">
                      Email
                    </label>
                    <input
                      name="email"
                      type="email"
                      required
                      className="mt-1.5 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2 text-[#171F26] outline-none focus:border-[#C1432E]"
                    />
                  </div>

                  {mode !== 'reset' && (
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-medium tracking-wide text-[#6B6152]">
                          Password
                        </label>
                        {mode === 'login' && (
                          <button
                            type="button"
                            onClick={() => switchMode('reset')}
                            className="text-xs text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26]"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={mode === 'signup' ? 8 : 6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="mt-1.5 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2 pr-7 text-[#171F26] outline-none focus:border-[#C1432E]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          className="absolute right-0 top-1/2 -translate-y-1/2 text-[#9B8F72] hover:text-[#171F26]"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          <EyeIcon open={showPassword} />
                        </button>
                      </div>

                      {mode === 'signup' && password.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {passwordChecks.map((c) => (
                            <li
                              key={c.label}
                              className={`flex items-center gap-1.5 text-xs ${
                                c.met ? 'text-[#3F7D53]' : 'text-[#B25C4E]'
                              }`}
                            >
                              <CheckIcon met={c.met} />
                              {c.label}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {mode === 'signup' && (
                    <div>
                      <label className="block text-xs font-medium tracking-wide text-[#6B6152]">
                        Confirm password
                      </label>
                      <input
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="mt-1.5 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2 text-[#171F26] outline-none focus:border-[#C1432E]"
                      />
                      {confirmPassword.length > 0 && (
                        <p
                          className={`mt-1 flex items-center gap-1.5 text-xs ${
                            passwordsMatch ? 'text-[#3F7D53]' : 'text-[#B25C4E]'
                          }`}
                        >
                          <CheckIcon met={passwordsMatch} />
                          {passwordsMatch ? 'Passwords match' : "Passwords don't match"}
                        </p>
                      )}
                    </div>
                  )}

                  {error && (
                    <p className="text-sm text-[#C1432E]">
                      Didn&apos;t go through: {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-sm bg-[#171F26] py-3 text-sm font-medium tracking-wide text-[#F7F2E7] transition hover:bg-[#232D38] disabled:opacity-50"
                  >
                    {loading
                      ? 'One sec...'
                      : mode === 'login'
                      ? 'Log in'
                      : mode === 'signup'
                      ? 'Create account'
                      : 'Send reset link'}
                  </button>
                </form>

                <button
                  onClick={() =>
                    switchMode(mode === 'reset' ? 'login' : mode === 'login' ? 'signup' : 'login')
                  }
                  className="mt-5 text-xs text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26]"
                >
                  {mode === 'reset'
                    ? 'Back to log in'
                    : mode === 'login'
                    ? "New here? Set up your card"
                    : 'Already a member? Log in'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}