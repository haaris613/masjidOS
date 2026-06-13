export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function DonationSuccessPage({
  params,
}: {
  params: Promise<{ mosqueId: string }>
}) {
  const { mosqueId } = await params
  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('name')
    .eq('user_id', mosqueId)
    .single()

  const mosqueName = profile?.name || 'the mosque'

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-5">
          <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">JazakAllah Khair!</h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-6">
          Your donation to <strong>{mosqueName}</strong> has been received. May Allah accept it and reward you abundantly.
        </p>
        <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 mb-6 text-left">
          <p className="text-xs font-semibold text-sky-800 mb-1">What happens next?</p>
          <ul className="text-xs text-sky-700 space-y-1">
            <li>• Your payment has been processed securely via Stripe</li>
            <li>• The mosque will receive the funds directly</li>
            <li>• If you declared Gift Aid, the mosque can claim an extra 25% from HMRC</li>
            <li>• A receipt has been sent to your email if you provided one</li>
          </ul>
        </div>
        <Link
          href={`/give/${mosqueId}`}
          className="block w-full text-center text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl transition"
        >
          Make another donation
        </Link>
        <Link
          href={`/mosque/${mosqueId}`}
          className="block w-full text-center text-sm text-gray-400 hover:text-gray-600 mt-3 transition"
        >
          Back to mosque app
        </Link>
      </div>
    </div>
  )
}
