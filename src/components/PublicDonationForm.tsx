'use client'

import { useState } from 'react'

const CATEGORIES = ['Sadaqah', 'Zakat', 'Lillah', 'Waqf', 'Ramadan Appeal', 'Building Fund', 'Other']

export default function PublicDonationForm({ mosqueId }: { mosqueId: string }) {
  const [step, setStep] = useState<'donation' | 'giftaid' | 'success'>('donation')

  // Donation fields
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Sadaqah')
  const [notes, setNotes] = useState('')
  const [giftAid, setGiftAid] = useState(false)

  // Gift Aid fields
  const [addressLine1, setAddressLine1] = useState('')
  const [city, setCity] = useState('')
  const [postcode, setPostcode] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const quickAmounts = [5, 10, 20, 50, 100]

  async function handleDonationStep(e: React.FormEvent) {
    e.preventDefault()
    if (giftAid) {
      setStep('giftaid')
    } else {
      await submitAll()
    }
  }

  async function handleGiftAidStep(e: React.FormEvent) {
    e.preventDefault()
    await submitAll()
  }

  async function submitAll() {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mosqueId,
          amount: parseFloat(amount),
          category,
          notes,
          fullName,
          email: email || null,
          giftAid,
          addressLine1: giftAid ? addressLine1 : undefined,
          city: giftAid ? city : undefined,
          postcode: giftAid ? postcode : undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong.')

      window.location.href = data.url
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  if (step === 'success') {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
        <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">JazakAllah Khair!</h2>
        <p className="text-gray-500 text-sm mb-1">
          Your donation of <strong>£{parseFloat(amount).toFixed(2)}</strong> has been recorded.
        </p>
        {giftAid && (
          <p className="text-sky-600 text-sm font-medium">
            Gift Aid declared — the mosque can claim an extra £{(parseFloat(amount) * 0.25).toFixed(2)} from HMRC.
          </p>
        )}
        <button
          onClick={() => { setStep('donation'); setAmount(''); setFullName(''); setEmail(''); setGiftAid(false) }}
          className="mt-6 text-sm text-emerald-600 hover:text-emerald-700 font-medium underline underline-offset-2"
        >
          Make another donation
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Step indicator */}
      {giftAid && (
        <div className="flex border-b border-gray-100">
          {['Donation', 'Gift Aid'].map((s, i) => {
            const current = (step === 'donation' && i === 0) || (step === 'giftaid' && i === 1)
            const done = step === 'giftaid' && i === 0
            return (
              <div key={s} className={`flex-1 py-3 text-center text-xs font-semibold transition-colors ${
                current ? 'text-emerald-600 border-b-2 border-emerald-500' :
                done ? 'text-gray-400' : 'text-gray-300'
              }`}>
                {done ? '✓ ' : `${i + 1}. `}{s}
              </div>
            )
          })}
        </div>
      )}

      <div className="p-5">
        {step === 'donation' && (
          <form onSubmit={handleDonationStep} className="space-y-4">
            {/* Quick amounts */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Amount</label>
              <div className="flex gap-2 mb-2 flex-wrap">
                {quickAmounts.map(a => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAmount(String(a))}
                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all ${
                      amount === String(a)
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-gray-200 text-gray-600 hover:border-emerald-300 hover:text-emerald-600'
                    }`}
                  >
                    £{a}
                  </button>
                ))}
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">£</span>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="Other amount"
                  required
                  min="0.50"
                  step="0.01"
                  className="w-full pl-8 pr-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Category</label>
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      category === c
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'border-gray-200 text-gray-500 hover:border-gray-400'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Your name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Full name"
                required
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Email <span className="text-gray-400 font-normal normal-case">(optional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="for your donation receipt"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Message <span className="text-gray-400 font-normal normal-case">(optional)</span>
              </label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="e.g. In memory of..."
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            {/* Gift Aid toggle */}
            <label className="flex items-start gap-3 bg-sky-50 border border-sky-100 rounded-xl p-3.5 cursor-pointer">
              <div className="relative mt-0.5 flex-shrink-0">
                <input
                  type="checkbox"
                  checked={giftAid}
                  onChange={e => setGiftAid(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-5 h-5 border-2 border-sky-300 rounded peer-checked:bg-sky-500 peer-checked:border-sky-500 transition-colors flex items-center justify-center">
                  {giftAid && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-sky-900">Add Gift Aid</p>
                <p className="text-xs text-sky-600 mt-0.5">
                  I&apos;m a UK taxpayer — boost my donation by 25% at no cost to me
                </p>
              </div>
            </label>

            {error && (
              <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition text-sm"
            >
              {loading ? 'Processing…' : giftAid ? 'Continue to Gift Aid →' : `Donate £${amount ? parseFloat(amount).toFixed(2) : '0.00'}`}
            </button>
          </form>
        )}

        {step === 'giftaid' && (
          <form onSubmit={handleGiftAidStep} className="space-y-4">
            <div className="bg-sky-50 rounded-xl p-3.5 mb-2">
              <p className="text-sm font-semibold text-sky-900">Gift Aid declaration</p>
              <p className="text-xs text-sky-600 mt-0.5">
                We need your home address to process Gift Aid. This is required by HMRC and kept confidential.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Address line 1 <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={addressLine1}
                onChange={e => setAddressLine1(e.target.value)}
                placeholder="House number and street"
                required
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  City <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder="e.g. London"
                  required
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Postcode <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={postcode}
                  onChange={e => setPostcode(e.target.value.toUpperCase())}
                  placeholder="e.g. E1 6RF"
                  required
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Legal confirmation */}
            <label className="flex items-start gap-3 bg-gray-50 border border-gray-100 rounded-xl p-3.5 cursor-pointer">
              <div className="relative mt-0.5 flex-shrink-0">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={e => setConfirmed(e.target.checked)}
                  required
                  className="sr-only peer"
                />
                <div className="w-5 h-5 border-2 border-gray-300 rounded peer-checked:bg-emerald-600 peer-checked:border-emerald-600 transition-colors flex items-center justify-center">
                  {confirmed && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>}
                </div>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                I confirm I am a UK taxpayer and understand that if I pay less Income Tax and/or Capital Gains Tax than the amount of Gift Aid claimed on all my donations it is my responsibility to pay any difference.
              </p>
            </label>

            {error && (
              <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('donation')}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl transition text-sm"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={loading || !confirmed}
                className="flex-2 flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm"
              >
                {loading ? 'Submitting…' : `Confirm & Donate £${parseFloat(amount || '0').toFixed(2)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
