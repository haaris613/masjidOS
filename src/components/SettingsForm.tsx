'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Profile = {
  name: string
  address_line1: string
  city: string
  postcode: string
  phone: string
  email: string
  website: string
  description: string
  charity_number: string
  is_public: boolean
}

export default function SettingsForm({ userId, initial }: { userId: string; initial: Partial<Profile> }) {
  const [form, setForm] = useState<Profile>({
    name: initial.name || '',
    address_line1: initial.address_line1 || '',
    city: initial.city || '',
    postcode: initial.postcode || '',
    phone: initial.phone || '',
    email: initial.email || '',
    website: initial.website || '',
    description: initial.description || '',
    charity_number: initial.charity_number || '',
    is_public: initial.is_public ?? true,
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  function set(field: keyof Profile, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function geocodePostcode(postcode: string): Promise<{ lat: number; lng: number } | null> {
    try {
      const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode)}`)
      const json = await res.json()
      if (json.status === 200) {
        return { lat: json.result.latitude, lng: json.result.longitude }
      }
    } catch {}
    return null
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    // Geocode postcode to lat/lng
    let coords: { lat: number; lng: number } | null = null
    if (form.postcode) {
      coords = await geocodePostcode(form.postcode)
    }

    const payload = {
      user_id: userId,
      name: form.name,
      address_line1: form.address_line1 || null,
      city: form.city || null,
      postcode: form.postcode || null,
      phone: form.phone || null,
      email: form.email || null,
      website: form.website || null,
      description: form.description || null,
      charity_number: form.charity_number || null,
      is_public: form.is_public,
      ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
    }

    const { error: upsertError } = await supabase
      .from('mosque_profiles')
      .upsert(payload, { onConflict: 'user_id' })

    if (upsertError) {
      setError(upsertError.message)
    } else {
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Mosque identity */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Mosque details</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Mosque name <span className="text-red-400">*</span>
            </label>
            <input
              type="text" value={form.name} onChange={e => set('name', e.target.value)} required
              placeholder="e.g. East London Mosque"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description</label>
            <textarea
              value={form.description} onChange={e => set('description', e.target.value)}
              placeholder="A short description of your mosque for the public directory..."
              rows={3}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Location */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Location</h3>
        <p className="text-xs text-gray-400 mb-3">Used to show your mosque on the public map. Enter your postcode to be found by local worshippers.</p>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Address</label>
            <input
              type="text" value={form.address_line1} onChange={e => set('address_line1', e.target.value)}
              placeholder="e.g. 46 Whitechapel Road"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">City</label>
              <input
                type="text" value={form.city} onChange={e => set('city', e.target.value)}
                placeholder="e.g. London"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Postcode</label>
              <input
                type="text" value={form.postcode} onChange={e => set('postcode', e.target.value.toUpperCase())}
                placeholder="e.g. E1 1EQ"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Charity */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Charity details</h3>
        <p className="text-xs text-gray-400 mb-3">Your charity number appears on Gift Aid exports submitted to HMRC.</p>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Charity Commission number</label>
          <input
            type="text" value={form.charity_number} onChange={e => set('charity_number', e.target.value)}
            placeholder="e.g. 1234567"
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Contact */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Contact</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Phone</label>
              <input
                type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                placeholder="+44 20 7000 0000"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email</label>
              <input
                type="email" value={form.email} onChange={e => set('email', e.target.value)}
                placeholder="info@yourmosque.org"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Website</label>
            <input
              type="url" value={form.website} onChange={e => set('website', e.target.value)}
              placeholder="https://yourmosque.org"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Visibility */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Visibility</h3>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox" checked={form.is_public} onChange={e => set('is_public', e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-gray-300 text-emerald-600"
          />
          <div>
            <p className="text-sm font-semibold text-gray-800">Show on public mosque map</p>
            <p className="text-xs text-gray-400 mt-0.5">Your mosque will appear in the directory so local worshippers can find you</p>
          </div>
        </label>
      </div>

      {error && <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>}
      {success && (
        <div className="bg-emerald-50 text-emerald-700 text-xs px-3.5 py-2.5 rounded-lg border border-emerald-100 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
          Settings saved{form.postcode ? ' — location updated on map' : ''}
        </div>
      )}

      <button type="submit" disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm">
        {loading ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  )
}
