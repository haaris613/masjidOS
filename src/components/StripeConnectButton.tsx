'use client'

import { useState } from 'react'

export default function StripeConnectButton({
  isConnected,
  onboarded,
}: {
  isConnected: boolean
  onboarded: boolean
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleConnect() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/stripe/connect', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to connect Stripe')
      window.location.href = data.url
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 bg-violet-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900">Online Donations (Stripe)</h3>
          <p className="text-xs text-gray-400">Accept card payments from your congregation</p>
        </div>
        {onboarded && (
          <span className="ml-auto text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
            Connected
          </span>
        )}
        {isConnected && !onboarded && (
          <span className="ml-auto text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full">
            Setup incomplete
          </span>
        )}
      </div>

      {onboarded ? (
        <div className="space-y-3">
          <p className="text-xs text-gray-500 leading-relaxed">
            Your Stripe account is connected. Donations made via your public donation page will be transferred directly to your bank account. Mosque OS takes a 1.5% platform fee.
          </p>
          <button
            onClick={handleConnect}
            disabled={loading}
            className="text-xs font-semibold text-violet-600 hover:text-violet-700 underline underline-offset-2 disabled:opacity-50"
          >
            {loading ? 'Loading…' : 'Manage Stripe account →'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-gray-500 leading-relaxed">
            Connect a Stripe account to accept online donations. Funds go directly to your bank. Mosque OS takes a 1.5% platform fee on top of Stripe&apos;s standard fee (1.4% + 20p for UK cards).
          </p>
          <ul className="text-xs text-gray-400 space-y-1">
            <li>• No monthly fees — pay only when you receive donations</li>
            <li>• Gift Aid declarations captured automatically</li>
            <li>• Donations appear in your finance dashboard instantly</li>
          </ul>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button
            onClick={handleConnect}
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              'Connecting…'
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Connect Stripe account
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
