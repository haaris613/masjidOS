export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import EventForm from '@/components/EventForm'

const CATEGORY_COLOURS: Record<string, string> = {
  "Jumu'ah":   'bg-emerald-50 text-emerald-700',
  'Tarawih':   'bg-violet-50 text-violet-700',
  'Eid':       'bg-amber-50 text-amber-700',
  'Class':     'bg-sky-50 text-sky-700',
  'Community': 'bg-rose-50 text-rose-700',
  'Hall Hire': 'bg-orange-50 text-orange-700',
  'General':   'bg-gray-100 text-gray-600',
}

function CategoryBadge({ category }: { category: string }) {
  const cls = CATEGORY_COLOURS[category] ?? CATEGORY_COLOURS['General']
  return <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${cls}`}>{category}</span>
}

export default async function EventsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const now = new Date().toISOString()

  const { data: upcoming } = await supabase
    .from('events').select('*').gte('event_date', now).order('event_date', { ascending: true })

  const { data: past } = await supabase
    .from('events').select('*').lt('event_date', now).order('event_date', { ascending: false }).limit(10)

  const { data: rooms } = await supabase.from('rooms').select('id, name').order('name')

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Events</h1>
          <p className="text-sm text-gray-400 mt-0.5">Schedule and manage mosque events</p>
        </div>
        <Link href="/dashboard/rooms" className="text-xs font-medium text-gray-500 hover:text-gray-800 flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-2 rounded-lg shadow-sm transition">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          Manage rooms
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Create event</h2>
            <EventForm rooms={rooms ?? []} mosqueId={user?.id ?? ''} />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Upcoming</h2>
              <span className="text-xs font-semibold bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full">{upcoming?.length ?? 0}</span>
            </div>
            {upcoming && upcoming.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {upcoming.map(e => (
                  <div key={e.id} className="flex items-start gap-4 px-5 py-4">
                    <div className="w-11 h-11 bg-slate-900 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">
                        {new Date(e.event_date).toLocaleDateString('en-GB', { month: 'short' })}
                      </span>
                      <span className="text-base font-bold text-white leading-tight">
                        {new Date(e.event_date).getDate()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <p className="text-sm font-semibold text-gray-900">{e.title}</p>
                        <CategoryBadge category={e.category ?? 'General'} />
                        {e.is_recurring && (
                          <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            {e.recurrence}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
                        {e.start_time && <span>🕐 {e.start_time.slice(0,5)}{e.end_time ? ` – ${e.end_time.slice(0,5)}` : ''}</span>}
                        {e.location && <span>📍 {e.location}</span>}
                        {e.capacity && <span>👥 Capacity: {e.capacity}</span>}
                      </div>
                      {e.description && <p className="text-xs text-gray-400 mt-1 truncate">{e.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <p className="text-sm font-medium text-gray-500">No upcoming events</p>
                <p className="text-xs text-gray-400 mt-1">Use the form to schedule one</p>
              </div>
            )}
          </div>

          {past && past.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-50">
                <h2 className="text-sm font-semibold text-gray-400">Past events</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {past.map(e => (
                  <div key={e.id} className="flex items-center gap-4 px-5 py-3 opacity-60">
                    <div className="w-9 h-9 bg-gray-100 rounded-lg flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-[9px] font-bold text-gray-400 uppercase leading-none">{new Date(e.event_date).toLocaleDateString('en-GB', { month: 'short' })}</span>
                      <span className="text-sm font-bold text-gray-500 leading-tight">{new Date(e.event_date).getDate()}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-600 flex-1 truncate">{e.title}</p>
                    <CategoryBadge category={e.category ?? 'General'} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
