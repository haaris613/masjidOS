'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const CATEGORIES = ['Sadaqah', 'Zakat', 'Lillah', 'Waqf', 'Ramadan Appeal', 'Building Fund', 'Other']

export default function DonationForm() {
  const [donorName, setDonorName] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Sadaqah')
  const [giftAid, setGiftAid] = useState(false)
  const [addressLine1, setAddressLine1] = useState('')
  const [postcode, setPostcode] = useState('')
  const [notes, setNotes] = useState('')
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
    const mosque_id = user?.id || null

    let donor_id: string | null = null

    // If Gift Aid, find or create a donor record so R68 export has full address data
    if (giftAid && donorName && postcode) {
      // Check if donor already exists by name
      const { data: existing } = await supabase
        .from('donors')
        .select('id, postcode')
        .eq('mosque_id', mosque_id ?? '')
        .ilike('full_name', donorName.trim())
        .maybeSingle()

      if (existing) {
        donor_id = existing.id
        // Update address if it was missing
        if (!existing.postcode) {
          await supabase.from('donors').update({
            address_line1: addressLine1 || null,
            postcode: postcode.toUpperCase(),
          }).eq('id', existing.id)
        }
      } else {
        const { data: newDonor } = await supabase
          .from('donors')
          .insert({
            mosque_id,
            full_name: donorName,
            address_line1: addressLine1 || null,
            postcode: postcode.toUpperCase(),
            gift_aid_declared: true,
            gift_aid_declared_at: new Date().toISOString(),
          })
          .select('id')
          .single()
        if (newDonor) donor_id = newDonor.id
      }
    }

    const { error: insertError } = await supabase.from('donations').insert({
      ...(mosque_id ? { mosque_id } : {}),
      donor_name: donorName || null,
      ...(donor_id ? { donor_id } : {}),
      amount: parseFloat(amount),
      gift_aid_eligible: giftAid,
      notes: notes ? `${category} — ${notes}` : category,
    })

    if (insertError) {
      setError(insertError.message)
    } else {
      setSuccess(true)
      setDonorName(''); setAmount(''); setGiftAid(false)
      setAddressLine1(''); setPostcode(''); setNotes('')
      setCategory('Sadaqah')
      setTimeout(() => setSuccess(false), 3000)
      router.refresh()
    }
    setLoading(false)
  }

  const inputCls = 'w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Donor name */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Donor name <span className="text-gray-300 font-normal normal-case">(optional)</span>
        </label>
        <input type="text" value={donorName} onChange={e => setDonorName(e.target.value)}
          placeholder="e.g. Brother Ahmed" className={inputCls} />
      </div>

      {/* Amount */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Amount <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">£</span>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
            placeholder="0.00" required min="0.01" step="0.01"
            className={`${inputCls} pl-8`} />
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Category</label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map(c => (
            <button key={c} type="button" onClick={() => setCategory(c)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                category === c ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Gift Aid */}
      <div>
        <label className="flex items-start gap-3 cursor-pointer bg-sky-50 border border-sky-100 rounded-xl p-3">
          <div className="relative mt-0.5 flex-shrink-0">
            <input type="checkbox" checked={giftAid} onChange={e => setGiftAid(e.target.checked)} className="sr-only peer" />
            <div className="w-5 h-5 border-2 border-sky-300 rounded peer-checked:bg-sky-500 peer-checked:border-sky-500 transition-colors flex items-center justify-center">
              {giftAid && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-sky-900">Gift Aid eligible</p>
            <p className="text-xs text-sky-600 mt-0.5">Donor is a UK taxpayer — mosque claims 25% from HMRC</p>
          </div>
        </label>

        {/* Address fields — required for HMRC R68 */}
        {giftAid && (
          <div className="mt-2 p-3 bg-sky-50/60 border border-sky-100 rounded-xl space-y-2">
            <p className="text-[11px] font-semibold text-sky-700 uppercase tracking-wide">Required for HMRC claim</p>
            <input type="text" value={addressLine1} onChange={e => setAddressLine1(e.target.value)}
              placeholder="House number & street" className={inputCls} />
            <input type="text" value={postcode} onChange={e => setPostcode(e.target.value.toUpperCase())}
              placeholder="Postcode (e.g. E1 6RF)" required={giftAid}
              className={`${inputCls} font-mono uppercase`} />
          </div>
        )}
      </div>

      {/* Notes */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Notes <span className="text-gray-300 font-normal normal-case">(optional)</span>
        </label>
        <input type="text" value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="e.g. In memory of..." className={inputCls} />
      </div>

      {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2.5 rounded-xl border border-red-100">{error}</div>}
      {success && (
        <div className="bg-emerald-50 text-emerald-700 text-sm px-3 py-2.5 rounded-xl border border-emerald-100 flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
          Donation logged!
        </div>
      )}

      <button type="submit" disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm">
        {loading ? 'Saving…' : 'Log donation'}
      </button>
    </form>
  )
}
