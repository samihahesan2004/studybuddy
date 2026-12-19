'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  getMessages,
  sendMessage,
  deleteMessage,
  type Message,
} from '@/features/friends/api/actions'

function merge(prev: Message[], latest: Message[]) {
  const urls = new Map(prev.map((m) => [m.id, m.image_url]))
  return latest.map((m) => ({ ...m, image_url: urls.get(m.id) ?? m.image_url }))
}

function time(value: string) {
  return new Date(value).toLocaleString('en-AU', {
    timeZone: 'Australia/Sydney',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export default function ChatWindow({
  friendshipId,
  currentUserId,
  initialMessages,
}: {
  friendshipId: string
  currentUserId: string
  initialMessages: Message[]
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [otherTyping, setOtherTyping] = useState(false)
  const [uploading, setUploading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>['channel']> | null>(null)
  const lastTypingSent = useRef(0)
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length, otherTyping])

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase.channel(`typing:${friendshipId}`)
    channel
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload?.userId === currentUserId) return
        setOtherTyping(true)
        if (typingTimer.current) clearTimeout(typingTimer.current)
        typingTimer.current = setTimeout(() => setOtherTyping(false), 3000)
      })
      .subscribe()
    channelRef.current = channel
    return () => {
      if (typingTimer.current) clearTimeout(typingTimer.current)
      supabase.removeChannel(channel)
      channelRef.current = null
    }
  }, [friendshipId, currentUserId])

  useEffect(() => {
    let pending = false

    async function refresh() {
      if (document.hidden) {
        pending = true
        return
      }
      pending = false
      const latest = await getMessages(friendshipId)
      setMessages((prev) => merge(prev, latest))
    }

    function onVisible() {
      if (!document.hidden && pending) refresh()
    }

    const supabase = createClient()
    const channel = supabase
      .channel(`messages:${friendshipId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages', filter: `friendship_id=eq.${friendshipId}` },
        () => refresh()
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'messages' }, (payload) => {
        const id = (payload.old as { id?: string })?.id
        if (id) setMessages((prev) => prev.filter((m) => m.id !== id))
      })
      .subscribe()

    const timer = setInterval(refresh, 20000)
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      supabase.removeChannel(channel)
    }
  }, [friendshipId])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || sending) return
    setSending(true)
    setError(null)
    const result = await sendMessage(friendshipId, text)
    if (result.error) {
      setError(result.error)
    } else {
      setText('')
      setOtherTyping(false)
      const latest = await getMessages(friendshipId)
      setMessages((prev) => merge(prev, latest))
    }
    setSending(false)
  }

  function handleTyping(value: string) {
    setText(value)
    const now = Date.now()
    if (value && now - lastTypingSent.current > 2000) {
      lastTypingSent.current = now
      channelRef.current?.send({ type: 'broadcast', event: 'typing', payload: { userId: currentUserId } })
    }
  }

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Photos must be JPG, PNG, WebP or GIF.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Photos must be under 5 MB.')
      return
    }
    setUploading(true)
    setError(null)
    const supabase = createClient()
    const ext = file.type.split('/')[1]
    const path = `${friendshipId}/${currentUserId}-${Date.now()}.${ext}`
    const { error: uploadError } = await supabase.storage.from('chat-media').upload(path, file)
    if (uploadError) {
      setUploading(false)
      setError(uploadError.message)
      return
    }
    const result = await sendMessage(friendshipId, '', path)
    if (result.error) {
      setError(result.error)
    } else {
      const latest = await getMessages(friendshipId)
      setMessages((prev) => merge(prev, latest))
    }
    setUploading(false)
  }

  async function handleDelete(id: string) {
    setMessages((prev) => prev.filter((m) => m.id !== id))
    const result = await deleteMessage(id)
    if (result.error) {
      setError(result.error)
      const latest = await getMessages(friendshipId)
      setMessages((prev) => merge(prev, latest))
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
        {messages.length === 0 && (
          <p className="text-sm text-[#8FA0B3]">No messages yet. Say hi.</p>
        )}
        {messages.map((m, index) => {
          const mine = m.sender_id === currentUserId
          const lastMine = mine && !messages.slice(index + 1).some((n) => n.sender_id === currentUserId)
          return (
            <div key={m.id} className={`group flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[75%] whitespace-pre-wrap break-words rounded-sm px-3 py-2 text-sm ${
                  mine ? 'bg-[#F4C744] text-[#171F26]' : 'border border-[#2A3440] bg-[#1D2733] text-[#EDEAE0]'
                }`}
              >
                {m.image_url && (
                  <a href={m.image_url} target="_blank" rel="noreferrer">
                    <img
                      src={m.image_url}
                      alt="Shared photo"
                      className={`max-h-64 max-w-full rounded-sm object-cover ${m.body ? 'mb-2' : ''}`}
                    />
                  </a>
                )}
                {m.body}
              </div>
              <div className="mt-1 flex items-center gap-3 text-xs text-[#5E6B7B]">
                <span>{time(m.created_at)}</span>
                {lastMine && <span>{m.read_at ? 'Seen' : 'Sent'}</span>}
                {mine && (
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="opacity-0 transition hover:text-[#C1432E] focus:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          )
        })}
        {otherTyping && <p className="text-xs text-[#8FA0B3]">typing...</p>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="border-t border-[#2A3440] p-4">
        {error && <p className="mb-2 text-sm text-[#C1432E]">{error}</p>}
        <div className="flex gap-3">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handlePhoto} className="hidden" />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            aria-label="Send a photo"
            className="rounded-sm border border-[#2A3440] px-3 text-[#8FA0B3] hover:border-[#F4C744] hover:text-[#F4C744] disabled:opacity-50"
          >
            {uploading ? (
              <span className="text-xs">...</span>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            )}
          </button>
          <input
            value={text}
            onChange={(e) => handleTyping(e.target.value)}
            maxLength={1000}
            placeholder="Write a message"
            className="w-full rounded-sm border border-[#2A3440] bg-[#1D2733] px-3 py-2.5 text-[#EDEAE0] placeholder:text-[#5E6B7B] outline-none focus:border-[#F4C744]"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="rounded-sm bg-[#F4C744] px-5 py-2.5 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}
