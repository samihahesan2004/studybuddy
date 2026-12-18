'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { logOut } from '@/features/auth/api/actions'

type AvatarMenuProps = {
  avatarUrl: string | null
  name: string | null
}

export function AvatarMenu({ avatarUrl, name }: AvatarMenuProps) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const initial = name?.charAt(0).toUpperCase() ?? '?'

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#2A3440] bg-[#232D38] text-sm text-[#EDEAE0] hover:border-[#8FA0B3]"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="Your avatar" className="h-full w-full object-cover" />
        ) : (
          initial
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-44 rounded-sm border border-[#E4DAC3] bg-[#FBF8F0] py-1 shadow-lg">
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm text-[#171F26] hover:bg-[#F4C744]/10"
          >
            Profile
          </Link>
          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm text-[#171F26] hover:bg-[#F4C744]/10"
          >
            Settings
          </Link>
          <div className="my-1 h-px bg-[#E4DAC3]" />
          <form action={logOut}>
            <button
              type="submit"
              className="block w-full px-4 py-2 text-left text-sm text-[#C1432E] hover:bg-[#C1432E]/5"
            >
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  )
}