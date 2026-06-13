export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AnnouncementForm from '@/components/AnnouncementForm'

const CATEGORY_STYLES: Record<string, string> = {
  'General':  'bg-gray-100 text-gray-600',
  'Urgent':   'bg-red-50 text-red-600',
  "Jumu'ah":  'bg-emerald-50 text-emerald-700',
  'Ramadan':  'bg-violet-50 text-violet-700',
  'Event':    'bg-sky-50 text-sky-700',
}

export default async function AnnouncementsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: announcements } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })

  const displayUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/display/${user.id}`

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Announcements</h1>
        <p className="text-sm text-gray-400 mt-0.5">Publish messages to your congregation</p>
      </div>

      {/* TV Display banner */}
      <div className="bg-slate-900 rounded-xl px-5 py-4 mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">TV Display screen</p>
            <p className="text-xs text-slate-400">Open this URL on your mosque screen — shows prayer times, announcements and Quran ayah. Auto-updates.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <code className="text-xs bg-slate-800 text-emerald-400 px-3 py-1.5 rounded-lg font-mono truncate max-w-[160px]">
            /display/{user.id.slice(0, 8)}…
          </code>
          <a
            href={displayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg transition"
          >
            Open screen →
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">New announcement</h2>
            <AnnouncementForm mosqueId={user.id} />
          </div>
        </div>

        {/* List */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">All announcements</h2>
            <span className="text-xs font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
              {announcements?.length ?? 0}
            </span>
          </div>

          {announcements && announcements.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {announcements.map(a => (
                <div key={a.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="text-sm font-semibold text-gray-900">{a.title}</p>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${CATEGORY_STYLES[a.category] ?? CATEGORY_STYLES['General']}`}>
                          {a.category}
                        </span>
                        {a.target_audience !== 'Everyone' && (
                          <span className="text-[11px] font-medium text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
                            {a.target_audience}
                          </span>
                        )}
                        {a.status === 'draft' && (
                          <span className="text-[11px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Draft</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 leading-relaxed">{a.body}</p>
                      <p className="text-xs text-gray-400 mt-1.5">
                        {new Date(a.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-1.5 ${a.status === 'published' ? 'bg-emerald-400' : 'bg-gray-300'}`} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-500">No announcements yet</p>
              <p className="text-xs text-gray-400 mt-1">Use the form to publish your first one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
