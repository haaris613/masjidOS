'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function RoomForm({ mosqueId }: { mosqueId: string }) {
  const [name, setName] = useState('')
  const [capacity, setCapacity] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    const mosque_id = user?.id || mosqueId || null

    const { error: insertError } = await supabase.from('rooms').insert({
      ...(mosque_id ? { mosque_id } : {}),
      name,
      capacity: capacity ? parseInt(capacity) : null,
      description: description || null,
    })

    if (insertError) {
      setError(insertError.message)
    } else {
      setSuccess(true)
      setName(''); setCapacity(''); setDescription('')
      setTimeout(() => setSuccess(false), 3000)
      router.refresh()
    }
    setLoading(false)
  }

  const PRESETS = ['Main Prayer Hall', 'Sisters Prayer Hall', 'Classroom 1', 'Classroom 2', 'Meeting Room', 'Wudu Area']

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Room name <span className="text-red-400">*</span>
        </label>
        <input
          type="text" value={name} onChange={e => setName(e.target.value)}
          placeholder="e.g. Main Prayer Hall" required
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {PRESETS.map(p => (
            <button key={p} type="button" onClick={() => setName(p)}
              className="text-[11px] px-2 py-1 rounded-md bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200 transition">
              {p}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Capacity</label>
        <input
          type="number" value={capacity} onChange={e => setCapacity(e.target.value)}
          placeholder="Max number of people" min="1"
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Notes</label>
        <input
          type="text" value={description} onChange={e => setDescription(e.target.value)}
          placeholder="e.g. Has projector, ground floor"
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      {error && <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>}
      {success && (
        <div className="bg-emerald-50 text-emerald-700 text-xs px-3.5 py-2.5 rounded-lg border border-emerald-100 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
          Room added!
        </div>
      )}

      <button type="submit" disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm">
        {loading ? 'Saving…' : 'Add room'}
      </button>
    </form>
  )
}
