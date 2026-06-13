export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DonationForm from '@/components/DonationForm'

export default async function DonationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: donations } = await supabase
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false })

  const total = donations?.reduce((sum, d) => sum + Number(d.amount), 0) ?? 0
  const giftAidEligibleTotal = donations?.filter(d => d.gift_aid_eligible).reduce((sum, d) => sum + Number(d.amount), 0) ?? 0

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Donations</h1>
        <p className="text-sm text-gray-400 mt-0.5">Log and track all mosque donations</p>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total received', value: `£${total.toFixed(2)}`, color: 'text-gray-900' },
          { label: 'No. of donations', value: String(donations?.length ?? 0), color: 'text-gray-900' },
          { label: 'Gift Aid eligible', value: `£${giftAidEligibleTotal.toFixed(2)}`, color: 'text-sky-600' },
          { label: 'Gift Aid claimable', value: `£${(giftAidEligibleTotal * 0.25).toFixed(2)}`, color: 'text-sky-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl px-4 py-3.5 border border-gray-100 shadow-sm">
            <p className="text-xs font-medium text-gray-400 mb-1">{s.label}</p>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Log a donation</h2>
            <DonationForm />
          </div>
        </div>

        {/* Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50">
            <h2 className="text-sm font-semibold text-gray-900">All donations</h2>
          </div>
          {donations && donations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-50">
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Donor</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Amount</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Gift Aid</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {donations.map(d => (
                    <tr key={d.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                            {(d.donor_name || 'A').charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-900">{d.donor_name || <span className="text-gray-400 font-normal italic">Anonymous</span>}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-gray-900">£{Number(d.amount).toFixed(2)}</td>
                      <td className="px-5 py-3.5">
                        {d.gift_aid_eligible
                          ? <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full">✓ Yes</span>
                          : <span className="text-gray-300 text-xs">—</span>
                        }
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">
                        {new Date(d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs max-w-[120px] truncate">{d.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-500">No donations logged yet</p>
              <p className="text-xs text-gray-400 mt-1">Use the form to log your first donation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
