'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const rules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
  { label: 'One special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

export default function ResetPasswordForm() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [invalid, setInvalid] = useState(false)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    const code = new URLSearchParams(window.location.search).get('code')

    async function init() {
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) {
          setInvalid(true)
          return
        }
        window.history.replaceState(null, '', '/reset-password')
      }
      const { data } = await supabase.auth.getSession()
      if (data.session) setReady(true)
      else setInvalid(true)
    }

    init()
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!rules.every((r) => r.test(password))) {
      setError('Password does not meet the requirements.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setLoading(false)
      setError(error.message)
      return
    }
    router.push('/')
    router.refresh()
  }

  const input =
    'w-full rounded-sm border border-[#2A3440] bg-[#171F26] px-3 py-2.5 text-sm text-[#EDEAE0] outline-none focus:border-[#F4C744]'

  return (
    <div className="mx-auto flex min-h-[calc(100vh-65px)] max-w-sm items-center px-6">
      <div className="w-full rounded-sm border border-[#2A3440] bg-[#1D2733] p-8">
        <h1 className="text-xl font-bold text-[#EDEAE0]">Choose a new password</h1>

        {invalid ? (
          <div className="mt-4">
            <p className="text-sm text-[#8FA0B3]">
              This reset link has expired or already been used. Request a new one from the login page.
            </p>
            <Link href="/login" className="mt-4 inline-block text-sm text-[#F4C744] hover:underline">
              Back to log in
            </Link>
          </div>
        ) : !ready ? (
          <p className="mt-4 text-sm text-[#8FA0B3]">One sec...</p>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              className={input}
              autoComplete="new-password"
              required
            />
            <ul className="space-y-1 text-xs">
              {rules.map((r) => (
                <li key={r.label} className={r.test(password) ? 'text-[#7FC79A]' : 'text-[#8FA0B3]'}>
                  {r.test(password) ? '✓' : '•'} {r.label}
                </li>
              ))}
            </ul>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm new password"
              className={input}
              autoComplete="new-password"
              required
            />
            {error && <p className="text-sm text-[#C1432E]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-sm bg-[#F4C744] py-2.5 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Update password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
