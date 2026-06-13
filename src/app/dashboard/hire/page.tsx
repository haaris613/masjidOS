export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-600',
  deposit_paid: 'bg-blue-50 text-blue-600',
  paid: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-gray-100 text-gray-400',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  deposit_paid: 'Deposit paid',
  paid: 'Paid',
  cancelled: 'Cancelled',
}

export default async function HirePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: bookings } = await supabase
    .from('hall_hire')
    .select('*, rooms(name)')
    .order('booking_date', { ascending: true })

  const upcoming = bookings?.filter(b => b.booking_date >= new Date().toISOString().split('T')[0] && b.payment_status !== 'cancelled') ?? []
  const totalRevenue = bookings?.filter(b => b.payment_status === 'paid').reduce((s, b) => s + (b.total_amount ?? 0), 0) ?? 0
  const outstanding = bookings?.filter(b => b.payment_status === 'pending' || b.payment_status === 'deposit_paid').reduce((s, b) => s + (b.total_amount ?? 0) - (b.deposit_amount ?? 0), 0) ?? 0

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Hall Hire</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage room bookings and invoices</p>
        </div>
        <Link href="/dashboard/hire/new"
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New booking
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Upcoming bookings', value: String(upcoming.length), color: 'text-gray-900' },
          { label: 'Revenue collected', value: `£${totalRevenue.toFixed(2)}`, color: 'text-emerald-600' },
          { label: 'Outstanding balance', value: `£${outstanding.toFixed(2)}`, color: 'text-amber-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl px-4 py-3.5 border border-gray-100 shadow-sm">
            <p className="text-xs font-medium text-gray-400 mb-1">{s.label}</p>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Bookings list */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">All bookings</h2>
          <Link href="/dashboard/rooms" className="text-xs text-gray-400 hover:text-gray-600 transition">Manage rooms →</Link>
        </div>

        {bookings && bookings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  {['Date', 'Hirer', 'Room', 'Purpose', 'Amount', 'Status', ''].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-medium text-gray-900 text-xs">
                        {new Date(b.booking_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                      <p className="text-gray-400 text-[11px]">{(b.start_time as string).slice(0,5)} – {(b.end_time as string).slice(0,5)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-900">{b.hirer_name}</p>
                      <p className="text-gray-400 text-xs">{b.hirer_phone || b.hirer_email || ''}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">{(b.rooms as { name: string } | null)?.name || '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-500 max-w-[140px] truncate">{b.purpose}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-semibold text-gray-900">£{(b.total_amount ?? 0).toFixed(2)}</p>
                      {b.deposit_amount > 0 && <p className="text-[11px] text-gray-400">Deposit: £{b.deposit_amount.toFixed(2)}</p>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex text-[11px] font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[b.payment_status] ?? 'bg-gray-100 text-gray-500'}`}>
                        {STATUS_LABELS[b.payment_status] ?? b.payment_status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link href={`/dashboard/hire/${b.id}`} className="text-xs font-medium text-emerald-600 hover:text-emerald-700 transition">
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-500">No bookings yet</p>
            <p className="text-xs text-gray-400 mt-1">Create your first hall hire booking</p>
            <Link href="/dashboard/hire/new" className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition">
              New booking
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
