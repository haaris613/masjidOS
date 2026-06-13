'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function JanazahForm({ mosqueId, initial }: { mosqueId: string; initial?: Record<string, string | boolean | null> }) {
  const [form, setForm] = useState({
    deceased_name: (initial?.deceased_name as string) || '',
    date_of_death: (initial?.date_of_death as string) || '',
    age: (initial?.age as string) || '',
    gender: (initial?.gender as string) || 'Not specified',
    family_contact_name: (initial?.family_contact_name as string) || '',
    family_contact_phone: (initial?.family_contact_phone as string) || '',
    family_contact_email: (initial?.family_contact_email as string) || '',
    ghusl_date: (initial?.ghusl_date as string) || '',
    ghusl_time: (initial?.ghusl_time as string) || '',
    ghusl_location: (initial?.ghusl_location as string) || '',
    janazah_salah_date: (initial?.janazah_salah_date as string) || '',
    janazah_salah_time: (initial?.janazah_salah_time as string) || '',
    burial_location: (initial?.burial_location as string) || '',
    burial_date: (initial?.burial_date as string) || '',
    burial_time: (initial?.burial_time as string) || '',
    notes: (initial?.notes as string) || '',
    overseas_repatriation: (initial?.overseas_repatriation as boolean) || false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  function set(field: string, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    const mosque_id = user?.id || mosqueId || null

    const payload = {
      ...(mosque_id ? { mosque_id } : {}),
      deceased_name: form.deceased_name,
      date_of_death: form.date_of_death || null,
      age: form.age ? parseInt(form.age) : null,
      gender: form.gender,
      family_contact_name: form.family_contact_name || null,
      family_contact_phone: form.family_contact_phone || null,
      family_contact_email: form.family_contact_email || null,
      ghusl_date: form.ghusl_date || null,
      ghusl_time: form.ghusl_time || null,
      ghusl_location: form.ghusl_location || null,
      janazah_salah_date: form.janazah_salah_date || null,
      janazah_salah_time: form.janazah_salah_time || null,
      burial_location: form.burial_location || null,
      burial_date: form.burial_date || null,
      burial_time: form.burial_time || null,
      notes: form.notes || null,
      overseas_repatriation: form.overseas_repatriation,
    }

    const { data, error: insertError } = await supabase.from('janazah_cases').insert(payload).select().single()

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
    } else {
      router.push(`/dashboard/janazah/${data.id}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Deceased */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Deceased</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Full name <span className="text-red-400">*</span>
            </label>
            <input
              type="text" value={form.deceased_name} onChange={e => set('deceased_name', e.target.value)}
              placeholder="Name of the deceased" required
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Date of passing</label>
            <input
              type="date" value={form.date_of_death} onChange={e => set('date_of_death', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Age</label>
            <input
              type="number" value={form.age} onChange={e => set('age', e.target.value)}
              placeholder="e.g. 72" min={0} max={120}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Gender</label>
            <div className="flex gap-2">
              {['Brother', 'Sister', 'Child', 'Not specified'].map(g => (
                <button key={g} type="button" onClick={() => set('gender', g)}
                  className={`flex-1 text-xs py-2 rounded-lg font-medium border transition-all ${
                    form.gender === g ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:border-gray-400'
                  }`}
                >{g}</button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox" checked={form.overseas_repatriation}
                onChange={e => set('overseas_repatriation', e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-slate-900"
              />
              <span className="text-sm text-gray-600">Overseas repatriation required</span>
            </label>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Family contact */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Family liaison</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Contact name</label>
            <input
              type="text" value={form.family_contact_name} onChange={e => set('family_contact_name', e.target.value)}
              placeholder="Next of kin or family representative"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Phone</label>
            <input
              type="tel" value={form.family_contact_phone} onChange={e => set('family_contact_phone', e.target.value)}
              placeholder="+44 7700 000000"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email</label>
            <input
              type="email" value={form.family_contact_email} onChange={e => set('family_contact_email', e.target.value)}
              placeholder="family@example.com"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Ghusl */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Ghusl (washing)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Date</label>
            <input
              type="date" value={form.ghusl_date} onChange={e => set('ghusl_date', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Time</label>
            <input
              type="time" value={form.ghusl_time} onChange={e => set('ghusl_time', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Location</label>
            <input
              type="text" value={form.ghusl_location} onChange={e => set('ghusl_location', e.target.value)}
              placeholder="e.g. Ghusl room"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Janazah salah */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Janazah salah</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Date</label>
            <input
              type="date" value={form.janazah_salah_date} onChange={e => set('janazah_salah_date', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Time</label>
            <input
              type="time" value={form.janazah_salah_time} onChange={e => set('janazah_salah_time', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Burial */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Burial</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Burial ground</label>
            <input
              type="text" value={form.burial_location} onChange={e => set('burial_location', e.target.value)}
              placeholder="e.g. Woodlands Cemetery, Gillingham"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Date</label>
            <input
              type="date" value={form.burial_date} onChange={e => set('burial_date', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Time</label>
            <input
              type="time" value={form.burial_time} onChange={e => set('burial_time', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Notes */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Liaison notes</label>
        <textarea
          value={form.notes} onChange={e => set('notes', e.target.value)}
          placeholder="Any additional coordination notes, transport, family requests..."
          rows={3}
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent resize-none"
        />
      </div>

      {error && <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>}

      <button type="submit" disabled={loading}
        className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm">
        {loading ? 'Creating case…' : 'Create case'}
      </button>
    </form>
  )
}
