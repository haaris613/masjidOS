export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CopyLinkButton from '@/components/CopyLinkButton'

const ROLE_STYLES: Record<string, string> = {
  'Member':       'bg-gray-100 text-gray-600',
  'Volunteer':    'bg-sky-50 text-sky-700',
  'Imam':         'bg-emerald-50 text-emerald-700',
  'Trustee':      'bg-violet-50 text-violet-700',
  'Treasurer':    'bg-amber-50 text-amber-700',
  'Secretary':    'bg-orange-50 text-orange-700',
  'Youth Worker': 'bg-pink-50 text-pink-700',
  'Teacher':      'bg-teal-50 text-teal-700',
}

const STATUS_STYLES: Record<string, string> = {
  active:  'bg-emerald-50 text-emerald-700',
  lapsed:  'bg-gray-100 text-gray-500',
}

const ROLES = ['Imam', 'Trustee', 'Treasurer', 'Secretary', 'Volunteer', 'Youth Worker', 'Teacher', 'Member']

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; q?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { role: roleFilter, q } = await searchParams

  let query = supabase
    .from('members')
    .select('*')
    .order('created_at', { ascending: false })

  if (roleFilter && roleFilter !== 'all') {
    query = query.eq('role', roleFilter)
  }
  if (q) {
    query = query.ilike('full_name', `%${q}%`)
  }

  const { data: members } = await query

  const joinUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/join/${user.id}`

  const total = members?.length ?? 0
  const active = members?.filter(m => m.status === 'active').length ?? 0

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Members</h1>
        <p className="text-sm text-gray-400 mt-0.5">Your mosque community directory</p>
      </div>

      {/* Registration link banner */}
      <div className="bg-slate-900 rounded-xl px-5 py-4 mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Member registration link</p>
            <p className="text-xs text-slate-400">Share with your congregation — they fill in their own details</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <code className="text-xs bg-slate-800 text-emerald-400 px-3 py-1.5 rounded-lg font-mono truncate max-w-[160px]">
            /join/{user.id.slice(0, 8)}…
          </code>
          <CopyLinkButton url={joinUrl} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Total</p>
          <p className="text-2xl font-bold text-gray-900">{total}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Active</p>
          <p className="text-2xl font-bold text-emerald-600">{active}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Volunteers</p>
          <p className="text-2xl font-bold text-sky-600">{members?.filter(m => m.role === 'Volunteer').length ?? 0}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Committee</p>
          <p className="text-2xl font-bold text-violet-600">
            {members?.filter(m => ['Imam', 'Trustee', 'Treasurer', 'Secretary'].includes(m.role)).length ?? 0}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-3 flex-wrap">
          <form method="GET" className="flex items-center gap-2 flex-1 min-w-[180px]">
            {roleFilter && <input type="hidden" name="role" value={roleFilter} />}
            <div className="relative flex-1 max-w-xs">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                name="q" defaultValue={q || ''}
                placeholder="Search by name…"
                className="w-full pl-9 pr-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <button type="submit" className="text-xs font-semibold px-3 py-2 bg-slate-900 text-white rounded-lg">Search</button>
          </form>

          <div className="flex gap-1.5 flex-wrap">
            {['all', ...ROLES].map(r => (
              <a
                key={r}
                href={r === 'all' ? '/dashboard/members' : `/dashboard/members?role=${r}`}
                className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
                  (r === 'all' && !roleFilter) || roleFilter === r
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                {r === 'all' ? 'All' : r}
              </a>
            ))}
          </div>
        </div>

        {members && members.length > 0 ? (
          <div className="divide-y divide-gray-50">
            {members.map(m => (
              <div key={m.id} className="px-5 py-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 text-sm font-bold text-gray-500">
                    {m.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className="text-sm font-semibold text-gray-900">{m.full_name}</p>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${ROLE_STYLES[m.role] ?? ROLE_STYLES['Member']}`}>
                        {m.role}
                      </span>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[m.status] ?? STATUS_STYLES['active']}`}>
                        {m.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
                      {m.gender && m.gender !== 'Prefer not to say' && <span>{m.gender}</span>}
                      {m.email && <span>{m.email}</span>}
                      {m.phone && <span>{m.phone}</span>}
                    </div>
                    {m.skills && (m.skills as string[]).length > 0 && (
                      <div className="flex gap-1 flex-wrap mt-1.5">
                        {(m.skills as string[]).map(s => (
                          <span key={s} className="text-[10px] font-medium bg-sky-50 text-sky-600 px-1.5 py-0.5 rounded">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <p className="flex-shrink-0 text-xs text-gray-400">
                  {new Date(m.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-500">No members yet</p>
            <p className="text-xs text-gray-400 mt-1">Share the registration link with your congregation</p>
          </div>
        )}
      </div>
    </div>
  )
}
