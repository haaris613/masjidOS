export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import ReportsDateFilter from '@/components/ReportsDateFilter'
import DownloadCSVButton from '@/components/DownloadCSVButton'

function getDateRange(range: string): { from: string; to: string; label: string } {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

  if (range === 'last_month') {
    const first = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const last = new Date(now.getFullYear(), now.getMonth(), 0)
    return { from: fmt(first), to: fmt(last), label: first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) }
  }
  if (range === 'tax_year') {
    // UK tax year: 6 Apr to 5 Apr
    const year = now.getMonth() < 3 || (now.getMonth() === 3 && now.getDate() < 6) ? now.getFullYear() - 1 : now.getFullYear()
    return { from: `${year}-04-06`, to: `${year + 1}-04-05`, label: `Tax year ${year}/${String(year + 1).slice(2)}` }
  }
  if (range === 'all') {
    return { from: '2000-01-01', to: fmt(now), label: 'All time' }
  }
  // Default: this month
  const first = new Date(now.getFullYear(), now.getMonth(), 1)
  return { from: fmt(first), to: fmt(now), label: now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) }
}

const CATEGORY_STYLES: Record<string, string> = {
  'Sadaqah':   'bg-emerald-50 text-emerald-700',
  'Zakat':     'bg-violet-50 text-violet-700',
  'Lillah':    'bg-sky-50 text-sky-700',
  "Jumu'ah":   'bg-amber-50 text-amber-700',
  'Other':     'bg-gray-100 text-gray-600',
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { range = 'this_month' } = await searchParams
  const { from, to, label } = getDateRange(range)

  // Fetch donations in range with donor info
  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('name, charity_number')
    .eq('user_id', user.id)
    .single()

  const { data: donations } = await supabase
    .from('donations')
    .select('id, amount, notes, gift_aid_eligible, created_at, donor_name, donor_id, donors(full_name, address_line1, postcode)')
    .gte('created_at', `${from}T00:00:00`)
    .lte('created_at', `${to}T23:59:59`)
    .order('created_at', { ascending: false })

  const rows = donations ?? []

  // Summary stats
  const totalAmount = rows.reduce((s, d) => s + Number(d.amount), 0)
  const giftAidRows = rows.filter(d => d.gift_aid_eligible)
  const giftAidTotal = giftAidRows.reduce((s, d) => s + Number(d.amount), 0)
  const giftAidClaim = giftAidTotal * 0.25

  // By category — extract from notes field (stored as "Category — message" or just "Category")
  const byCategory: Record<string, number> = {}
  for (const d of rows) {
    const cat = (d.notes as string | null)?.split(' — ')[0]?.trim() || 'Other'
    byCategory[cat] = (byCategory[cat] || 0) + Number(d.amount)
  }

  // CSV data — all donations
  const allDonationsCSV = rows.map(d => {
    const donor = d.donors as { full_name?: string } | null
    return {
      Date: new Date(d.created_at).toLocaleDateString('en-GB'),
      Donor: donor?.full_name || (d.donor_name as string | null) || 'Anonymous',
      Notes: (d.notes as string | null) || '',
      Amount: Number(d.amount).toFixed(2),
      'Gift Aid': d.gift_aid_eligible ? 'Yes' : 'No',
    }
  })

  // CSV data — HMRC Gift Aid schedule
  // Standard columns: Title, First name, Last name, House name or number, Postcode, Aggregated donations, Sponsored event, Donation date
  const giftAidCSV = giftAidRows.map(d => {
    const donor = d.donors as { full_name?: string; address_line1?: string; postcode?: string } | null
    const rawName = donor?.full_name || (d.donor_name as string | null) || ''
    const nameParts = rawName.trim().split(' ')
    const firstName = nameParts.slice(0, -1).join(' ') || nameParts[0] || ''
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : ''
    // HMRC wants just the house number/name — first word of address_line1
    const houseNumber = (donor?.address_line1 || '').split(' ')[0] || ''
    return {
      Title: '',
      'First name': firstName,
      'Last name': lastName,
      'House name or number': houseNumber,
      Postcode: donor?.postcode || '',
      'Aggregated donations': Number(d.amount).toFixed(2),
      'Sponsored event': '',
      'Donation date': new Date(d.created_at).toLocaleDateString('en-GB'),
    }
  })

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Finance</h1>
          <p className="text-sm text-gray-400 mt-0.5">Reports and Gift Aid exports</p>
        </div>
        <Suspense fallback={null}>
          <ReportsDateFilter />
        </Suspense>
      </div>

      {/* Period label */}
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">{label}</p>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Total donations</p>
          <p className="text-3xl font-bold text-gray-900">£{totalAmount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-xs text-gray-400 mt-1">{rows.length} donation{rows.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Gift Aid eligible</p>
          <p className="text-3xl font-bold text-emerald-600">£{giftAidTotal.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-xs text-gray-400 mt-1">{giftAidRows.length} declaration{giftAidRows.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="bg-emerald-50 rounded-xl border border-emerald-100 shadow-sm p-5">
          <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-1">Gift Aid claim value</p>
          <p className="text-3xl font-bold text-emerald-700">£{giftAidClaim.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-xs text-emerald-500 mt-1">25p per £1 from HMRC</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* By category */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">By category</h2>
          {Object.keys(byCategory).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(byCategory)
                .sort(([, a], [, b]) => b - a)
                .map(([cat, amt]) => (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${CATEGORY_STYLES[cat] ?? CATEGORY_STYLES['Other']}`}>
                        {cat}
                      </span>
                      <span className="text-sm font-bold text-gray-900">£{amt.toLocaleString('en-GB', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 rounded-full"
                        style={{ width: `${totalAmount > 0 ? (amt / totalAmount) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No data for this period</p>
          )}
        </div>

        {/* Exports */}
        <div className="lg:col-span-2 space-y-4">
          {/* HMRC readiness banner */}
          {(() => {
            const missing = giftAidRows.filter(d => {
              const donor = d.donors as { postcode?: string } | null
              return !donor?.postcode
            })
            if (missing.length === 0 && giftAidRows.length > 0) return (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-3">
                <div className="w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-800">All {giftAidRows.length} Gift Aid donation{giftAidRows.length !== 1 ? 's' : ''} ready to claim</p>
                  <p className="text-xs text-emerald-600">Download the CSV and upload to HMRC Charities Online to claim £{giftAidClaim.toFixed(2)}</p>
                </div>
              </div>
            )
            if (missing.length > 0) return (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3">
                <div className="w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-amber-800">{missing.length} donation{missing.length !== 1 ? 's' : ''} missing address — HMRC will reject {missing.length !== 1 ? 'these' : 'this'}</p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    {missing.map(d => d.donor_name || 'Anonymous').join(', ')} —{' '}
                    <a href="/dashboard/donors" className="underline font-semibold">add missing postcodes in Donors</a> before exporting
                  </p>
                </div>
              </div>
            )
            return null
          })()}

          {/* Gift Aid export */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">HMRC Gift Aid schedule (R68)</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Upload to <span className="font-medium text-gray-500">HMRC Charities Online</span> — {giftAidRows.length} donation{giftAidRows.length !== 1 ? 's' : ''}
                  {profile?.charity_number && <span className="ml-1 text-gray-500">· Charity no. {profile.charity_number}</span>}
                  {!profile?.charity_number && <span className="ml-1 text-amber-500">· <a href="/dashboard/settings" className="underline">Add charity number in Settings</a></span>}
                </p>
              </div>
              <DownloadCSVButton
                data={giftAidCSV}
                filename={`gift-aid-r68-${today}.csv`}
                label="Download R68 CSV"
              />
            </div>
            {giftAidRows.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left font-semibold text-gray-400 pb-2 pr-4">Donor</th>
                      <th className="text-left font-semibold text-gray-400 pb-2 pr-4">Postcode</th>
                      <th className="text-right font-semibold text-gray-400 pb-2 pr-4">Amount</th>
                      <th className="text-right font-semibold text-gray-400 pb-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {giftAidRows.slice(0, 8).map(d => {
                      const donor = d.donors as { full_name?: string; address_line1?: string; postcode?: string } | null
                      return (
                        <tr key={d.id}>
                          <td className="py-2 pr-4 font-medium text-gray-900">{donor?.full_name || (d.donor_name as string | null) || '—'}</td>
                          <td className="py-2 pr-4 text-gray-500 font-mono">{donor?.postcode || '—'}</td>
                          <td className="py-2 pr-4 text-right font-bold text-gray-900">£{Number(d.amount).toFixed(2)}</td>
                          <td className="py-2 text-right text-gray-400">{new Date(d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {giftAidRows.length > 8 && (
                  <p className="text-xs text-gray-400 mt-2 text-center">+{giftAidRows.length - 8} more in export</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No Gift Aid eligible donations in this period</p>
            )}
          </div>

          {/* All donations export */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">All donations</h2>
                <p className="text-xs text-gray-400 mt-0.5">Full ledger for this period — {rows.length} row{rows.length !== 1 ? 's' : ''}</p>
              </div>
              <DownloadCSVButton
                data={allDonationsCSV}
                filename={`donations-${today}.csv`}
                label="Download CSV"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
