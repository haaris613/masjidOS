export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import HireStatusButton from '@/components/HireStatusButton'

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-600 border-amber-100',
  deposit_paid: 'bg-blue-50 text-blue-600 border-blue-100',
  paid: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  cancelled: 'bg-gray-100 text-gray-400 border-gray-200',
}
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending payment',
  deposit_paid: 'Deposit paid',
  paid: 'Fully paid',
  cancelled: 'Cancelled',
}

export default async function HireDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: b } = await supabase
    .from('hall_hire')
    .select('*, rooms(name)')
    .eq('id', id)
    .single()

  if (!b) notFound()

  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('name, phone, email, charity_number')
    .eq('user_id', user.id)
    .single()

  const balance = (b.total_amount ?? 0) - (b.deposit_amount ?? 0)

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href="/dashboard/hire" className="text-xs text-gray-400 hover:text-gray-600 transition flex items-center gap-1 mb-1">
            ← Back to bookings
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{b.invoice_number}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{b.hirer_name} · {new Date(b.booking_date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/hire/${id}/invoice`}
            className="text-sm font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print invoice
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Status card */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Payment status</h2>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${STATUS_STYLES[b.payment_status] ?? 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                {STATUS_LABELS[b.payment_status] ?? b.payment_status}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: 'Total fee', value: `£${(b.total_amount ?? 0).toFixed(2)}`, color: 'text-gray-900' },
                { label: 'Deposit paid', value: `£${(b.deposit_amount ?? 0).toFixed(2)}`, color: 'text-blue-600' },
                { label: 'Balance due', value: `£${balance.toFixed(2)}`, color: balance > 0 ? 'text-amber-600' : 'text-emerald-600' },
              ].map(s => (
                <div key={s.label} className="bg-gray-50 rounded-lg px-3 py-2.5">
                  <p className="text-[11px] text-gray-400 mb-0.5">{s.label}</p>
                  <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>
            <HireStatusButton bookingId={b.id} currentStatus={b.payment_status} />
          </div>

          {/* Booking info */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Booking details</h2>
            <dl className="space-y-3">
              {[
                { label: 'Purpose', value: b.purpose },
                { label: 'Room', value: (b.rooms as { name: string } | null)?.name || '—' },
                { label: 'Date', value: new Date(b.booking_date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) },
                { label: 'Time', value: `${(b.start_time as string).slice(0,5)} – ${(b.end_time as string).slice(0,5)}` },
                ...(b.notes ? [{ label: 'Notes', value: b.notes }] : []),
              ].map(row => (
                <div key={row.label} className="flex gap-4">
                  <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wide w-20 flex-shrink-0 pt-0.5">{row.label}</dt>
                  <dd className="text-sm text-gray-700">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Hirer details */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Hirer</h2>
            <div className="space-y-2.5">
              <div>
                <div className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center text-sm font-bold text-emerald-600 mb-2">
                  {b.hirer_name.charAt(0).toUpperCase()}
                </div>
                <p className="font-semibold text-gray-900 text-sm">{b.hirer_name}</p>
              </div>
              {b.hirer_email && <p className="text-xs text-gray-500">{b.hirer_email}</p>}
              {b.hirer_phone && <p className="text-xs text-gray-500">{b.hirer_phone}</p>}
              {b.hirer_address && <p className="text-xs text-gray-500 leading-relaxed">{b.hirer_address}</p>}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-2">Mosque</h2>
            <p className="text-sm font-medium text-gray-700">{profile?.name || 'Your Mosque'}</p>
            {profile?.phone && <p className="text-xs text-gray-500 mt-1">{profile.phone}</p>}
            {profile?.email && <p className="text-xs text-gray-500">{profile.email}</p>}
            {profile?.charity_number && <p className="text-xs text-gray-400 mt-1">Charity no. {profile.charity_number}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
