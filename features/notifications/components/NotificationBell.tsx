'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { getUnreadNotificationCount } from '@/features/notifications/api/actions'

export default function NotificationBell({ initialCount }: { initialCount: number }) {
  const [count, setCount] = useState(initialCount)
  const pathname = usePathname()

  useEffect(() => {
    let cancelled = false

    async function refresh() {
      if (document.hidden) return
      const next = await getUnreadNotificationCount()
      if (!cancelled) setCount(next)
    }

    refresh()
    const timer = setInterval(refresh, 10000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [pathname])

  return (
    <Link
      href="/notifications"
      aria-label="Notifications"
      className="relative rounded-full p-2 text-[#8FA0B3] hover:bg-[#232D38] hover:text-[#EDEAE0]"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F4C744] px-1 text-[10px] font-bold text-[#171F26]">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  )
}
