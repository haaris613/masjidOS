export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CopyLinkButton from '@/components/CopyLinkButton'
import EditDonorAddress from '@/components/EditDonorAddress'

export default async function DonorsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: donors } = await supabase
    .from('donors')
    .select('*, donations(count)')
    .order('created_at', { ascending: false })

  const declared = donors?.filter(d => d.gift_aid_declared).length ?? 0
  const total = donors?.length ?? 0
  const publicUrl = user ? `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/give/${user.id}` : ''

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Donors</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage donor profiles and Gift Aid declarations</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total donors', value: String(total), color: 'text-gray-900' },
          { label: 'Gift Aid declared', value: String(declared), color: 'text-emerald-600' },
          { label: 'Not yet declared', value: String(total - declared), color: 'text-amber-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl px-4 py-3.5 border border-gray-100 shadow-sm">
            <p className="text-xs font-medium text-gray-400 mb-1">{s.label}</p>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Public link banner */}
      {user && (
        <div className="bg-slate-900 rounded-xl px-5 py-4 mb-5 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-semibold text-white">Public donation page</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Share with your congregation — they log their own donations and submit Gift Aid declarations
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <code className="text-xs bg-slate-800 text-emerald-400 px-3 py-1.5 rounded-lg font-mono truncate max-w-[180px]">
              /give/{user.id.slice(0, 12)}…
            </code>
            <CopyLinkButton url={publicUrl} />
          </div>
        </div>
      )}

      {/* Donors table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50">
          <h2 className="text-sm font-semibold text-gray-900">All donors</h2>
        </div>

        {donors && donors.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  {['Name', 'Contact', 'Address', 'Gift Aid', 'Donations'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {donors.map(d => (
                  <tr key={d.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                          {d.full_name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900">{d.full_name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-gray-600 text-xs">{d.email || '—'}</p>
                      <p className="text-gray-400 text-xs">{d.phone || ''}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400">
                      {d.postcode
                        ? <span>{d.address_line1 ? `${d.address_line1}, ` : ''}{d.postcode}</span>
                        : <EditDonorAddress donorId={d.id} currentAddress={d.address_line1 ?? null} currentPostcode={d.postcode ?? null} />}
                    </td>
                    <td className="px-5 py-3.5">
                      {d.gift_aid_declared ? (
                        <div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            ✓ Declared
                          </span>
                          {d.gift_aid_declared_at && (
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              {new Date(d.gift_aid_declared_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                          ⏳ Pending
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500 font-medium">
                      {(d.donations as { count: number }[])?.[0]?.count ?? 0}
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
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-500">No donors yet</p>
            <p className="text-xs text-gray-400 mt-1">Share your public donation page with your congregation</p>
          </div>
        )}
      </div>
    </div>
  )
}
