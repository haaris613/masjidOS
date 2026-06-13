'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const CATEGORIES = ['General', 'Urgent', "Jumu'ah", 'Ramadan', 'Event']
const AUDIENCES = ['Everyone', 'Brothers', 'Sisters', 'Youth']

export default function AnnouncementForm({ mosqueId }: { mosqueId: string }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState('General')
  const [audience, setAudience] = useState('Everyone')
  const [status, setStatus] = useState<'published' | 'draft'>('published')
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

    const { error: insertError } = await supabase.from('announcements').insert({
      mosque_id: user?.id ?? mosqueId,
      title,
      body,
      category,
      target_audience: audience,
      status,
    })

    if (insertError) {
      setError(insertError.message)
    } else {
      setSuccess(true)
      setTitle(''); setBody(''); setCategory('General'); setAudience('Everyone'); setStatus('published')
      setTimeout(() => setSuccess(false), 3000)
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Title <span className="text-red-400">*</span>
        </label>
        <input
          type="text" value={title} onChange={e => setTitle(e.target.value)}
          placeholder="e.g. Jumu'ah reminder" required
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Message <span className="text-red-400">*</span>
        </label>
        <textarea
          value={body} onChange={e => setBody(e.target.value)}
          placeholder="Write your announcement here..." required rows={4}
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Category</label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map(c => (
            <button key={c} type="button" onClick={() => setCategory(c)}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium border transition-all ${
                category === c ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}
            >{c}</button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Audience</label>
        <div className="flex flex-wrap gap-1.5">
          {AUDIENCES.map(a => (
            <button key={a} type="button" onClick={() => setAudience(a)}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium border transition-all ${
                audience === a ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}
            >{a}</button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        {(['published', 'draft'] as const).map(s => (
          <button key={s} type="button" onClick={() => setStatus(s)}
            className={`flex-1 text-xs py-2 rounded-lg font-semibold border transition-all capitalize ${
              status === s ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:border-gray-400'
            }`}
          >
            {s === 'published' ? '🟢 Publish now' : '⏸ Save as draft'}
          </button>
        ))}
      </div>

      {error && <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>}
      {success && (
        <div className="bg-emerald-50 text-emerald-700 text-xs px-3.5 py-2.5 rounded-lg border border-emerald-100 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
          Announcement {status === 'published' ? 'published!' : 'saved as draft'}
        </div>
      )}

      <button type="submit" disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm">
        {loading ? 'Saving…' : status === 'published' ? 'Publish announcement' : 'Save draft'}
      </button>
    </form>
  )
}
