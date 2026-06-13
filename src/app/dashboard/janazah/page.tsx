export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-amber-50 text-amber-700',
  completed: 'bg-gray-100 text-gray-500',
}

export default async function JanazahPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: cases } = await supabase
    .from('janazah_cases')
    .select('*')
    .order('created_at', { ascending: false })

  const active = cases?.filter(c => c.status === 'active') ?? []
  const completed = cases?.filter(c => c.status === 'completed') ?? []

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Janazah</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage funeral coordination and support</p>
        </div>
        <Link
          href="/dashboard/janazah/new"
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New case
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Active cases</p>
          <p className="text-3xl font-bold text-amber-600">{active.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Completed</p>
          <p className="text-3xl font-bold text-gray-400">{completed.length}</p>
        </div>
      </div>

      {/* Active cases */}
      {active.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden mb-5">
          <div className="px-5 py-4 border-b border-gray-50">
            <h2 className="text-sm font-semibold text-gray-900">Active cases</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {active.map(c => (
              <Link key={c.id} href={`/dashboard/janazah/${c.id}`} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50/50 transition-colors group">
                <div>
                  <div className="flex items-center gap-2.5 mb-0.5">
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-slate-700">{c.deceased_name}</p>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[c.status]}`}>
                      Active
                    </span>
                    {c.overseas_repatriation && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">Repatriation</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    {c.date_of_death && (
                      <span>Passed {new Date(c.date_of_death).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    )}
                    {c.family_contact_name && <span>· Family: {c.family_contact_name}</span>}
                    {c.janazah_salah_date && (
                      <span>· Janazah: {new Date(c.janazah_salah_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                    )}
                  </div>
                </div>
                <svg className="w-4 h-4 text-gray-300 group-hover:text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Completed cases */}
      {completed.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Completed cases</h2>
            <span className="text-xs font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{completed.length}</span>
          </div>
          <div className="divide-y divide-gray-50">
            {completed.map(c => (
              <Link key={c.id} href={`/dashboard/janazah/${c.id}`} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50/50 transition-colors group opacity-70">
                <div>
                  <p className="text-sm font-semibold text-gray-700">{c.deceased_name}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                    {c.date_of_death && (
                      <span>Passed {new Date(c.date_of_death).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    )}
                  </div>
                </div>
                <svg className="w-4 h-4 text-gray-300 group-hover:text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {(!cases || cases.length === 0) && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-500">No cases yet</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">Create a case to begin coordinating janazah services</p>
          <Link
            href="/dashboard/janazah/new"
            className="text-sm bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2 rounded-lg transition"
          >
            New case
          </Link>
        </div>
      )}
    </div>
  )
}
