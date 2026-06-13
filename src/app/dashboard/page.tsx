export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

function StatCard({
  label,
  value,
  sub,
  accent,
  icon,
}: {
  label: string
  value: string
  sub?: string
  accent: string
  icon: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-gray-400">{label}</p>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900 tracking-tight">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const { data: monthDonations } = await supabase
    .from('donations')
    .select('amount, gift_aid_eligible')
    .gte('created_at', monthStart)

  const totalThisMonth = monthDonations?.reduce((sum, d) => sum + Number(d.amount), 0) ?? 0
  const giftAidEligible = monthDonations?.filter(d => d.gift_aid_eligible).reduce((sum, d) => sum + Number(d.amount), 0) ?? 0
  const giftAidClaimable = giftAidEligible * 0.25

  const { data: upcomingEvents } = await supabase
    .from('events')
    .select('*')
    .gte('event_date', new Date().toISOString())
    .order('event_date', { ascending: true })
    .limit(3)

  const { data: recentDonations } = await supabase
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5)

  const mosqueName = user?.user_metadata?.mosque_name || 'Your Mosque'

  const h = now.getHours()
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-7">
        <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-1">{greeting}</p>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{mosqueName}</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Congregation app banner */}
      <div className="bg-emerald-600 rounded-xl px-5 py-4 mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Congregation app</p>
            <p className="text-xs text-emerald-100">Share this link — prayer times, announcements & events on their phone</p>
          </div>
        </div>
        <a
          href={`/mosque/${user.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs bg-white text-emerald-700 font-semibold px-3 py-1.5 rounded-lg transition hover:bg-emerald-50 flex-shrink-0"
        >
          Open app →
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Donations this month"
          value={`£${totalThisMonth.toFixed(2)}`}
          sub={`${monthDonations?.length ?? 0} donation${(monthDonations?.length ?? 0) !== 1 ? 's' : ''}`}
          accent="bg-emerald-50 text-emerald-600"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard
          label="Gift Aid claimable"
          value={`£${giftAidClaimable.toFixed(2)}`}
          sub="25% of eligible donations"
          accent="bg-sky-50 text-sky-600"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" /></svg>}
        />
        <StatCard
          label="Upcoming events"
          value={String(upcomingEvents?.length ?? 0)}
          sub="scheduled ahead"
          accent="bg-violet-50 text-violet-600"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h2 className="text-sm font-semibold text-gray-900">Recent Donations</h2>
            <Link href="/dashboard/donations" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">View all →</Link>
          </div>
          {recentDonations && recentDonations.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {recentDonations.map(d => (
                <div key={d.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 text-xs font-bold text-gray-500">
                    {(d.donor_name || 'A').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{d.donor_name || 'Anonymous'}</p>
                    <p className="text-xs text-gray-400">{new Date(d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900">£{Number(d.amount).toFixed(2)}</p>
                    {d.gift_aid_eligible && <span className="text-[10px] font-semibold text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded">Gift Aid</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center px-6">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2" /></svg>
              </div>
              <p className="text-sm font-medium text-gray-500">No donations yet</p>
              <Link href="/dashboard/donations" className="text-xs text-emerald-600 hover:underline mt-1">Log your first donation →</Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
              <h2 className="text-sm font-semibold text-gray-900">Upcoming Events</h2>
              <Link href="/dashboard/events" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">Manage →</Link>
            </div>
            {upcomingEvents && upcomingEvents.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {upcomingEvents.map(e => (
                  <div key={e.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="w-9 h-9 bg-violet-50 rounded-lg flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-[9px] font-bold text-violet-500 uppercase leading-none">{new Date(e.event_date).toLocaleDateString('en-GB', { month: 'short' })}</span>
                      <span className="text-sm font-bold text-violet-700 leading-tight">{new Date(e.event_date).getDate()}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{e.title}</p>
                      <p className="text-xs text-gray-400 truncate">{e.description || 'No description'}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-8 text-center">
                <p className="text-sm text-gray-400">No upcoming events</p>
                <Link href="/dashboard/events" className="text-xs text-emerald-600 hover:underline mt-1 inline-block">Add one →</Link>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs font-medium text-gray-400 mb-3">Quick Actions</p>
            <div className="space-y-0.5">
              {[
                { href: '/dashboard/donations', label: 'Log a donation', em: true },
                { href: '/dashboard/janazah', label: 'New Janazah case', em: false },
                { href: '/dashboard/announcements', label: 'Send announcement', em: false },
                { href: '/dashboard/events', label: 'Create an event', em: false },
              ].map(a => (
                <Link key={a.href} href={a.href} className={`flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium ${a.em ? 'text-emerald-600' : 'text-gray-600'}`}>
                  {a.label}
                  <svg className="w-3.5 h-3.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
