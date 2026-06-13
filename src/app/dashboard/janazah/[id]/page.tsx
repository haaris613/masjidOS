export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import JanazahStatusButton from '@/components/JanazahStatusButton'

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
      <p className="text-sm text-gray-900">{value}</p>
    </div>
  )
}

function fmt(date: string | null) {
  if (!date) return null
  return new Date(date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

function fmtTime(t: string | null) {
  if (!t) return null
  const [h, m] = t.split(':')
  const d = new Date()
  d.setHours(Number(h), Number(m))
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export default async function JanazahCasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: c } = await supabase
    .from('janazah_cases')
    .select('*')
    .eq('id', id)
    .single()

  if (!c) redirect('/dashboard/janazah')

  const announcementsUrl = `/dashboard/announcements`

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/janazah" className="text-gray-400 hover:text-gray-600 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{c.deceased_name}</h1>
              {c.status === 'active' ? (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">Active</span>
              ) : (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Completed</span>
              )}
              {c.overseas_repatriation && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">Repatriation</span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Case opened {new Date(c.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              {c.gender && c.gender !== 'Not specified' && ` · ${c.gender}`}
              {c.age && ` · Age ${c.age}`}
            </p>
          </div>
        </div>
        <JanazahStatusButton caseId={c.id} currentStatus={c.status} />
      </div>

      <div className="space-y-4">
        {/* Congregation notification banner */}
        {c.status === 'active' && (
          <div className="bg-slate-900 rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Notify the congregation</p>
                <p className="text-xs text-slate-400">Post a janazah announcement to your congregation</p>
              </div>
            </div>
            <Link
              href={announcementsUrl}
              className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg transition flex-shrink-0"
            >
              Create announcement →
            </Link>
          </div>
        )}

        {/* Key dates timeline */}
        {(c.date_of_death || c.ghusl_date || c.janazah_salah_date || c.burial_date) && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Timeline</h2>
            <div className="space-y-3">
              {c.date_of_death && (
                <div className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Date of passing</p>
                    <p className="text-sm font-medium text-gray-900">{fmt(c.date_of_death)}</p>
                  </div>
                </div>
              )}
              {c.ghusl_date && (
                <div className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-blue-300 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Ghusl</p>
                    <p className="text-sm font-medium text-gray-900">
                      {fmt(c.ghusl_date)}{c.ghusl_time ? ` at ${fmtTime(c.ghusl_time)}` : ''}
                    </p>
                    {c.ghusl_location && <p className="text-xs text-gray-400">{c.ghusl_location}</p>}
                  </div>
                </div>
              )}
              {c.janazah_salah_date && (
                <div className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Janazah salah</p>
                    <p className="text-sm font-medium text-gray-900">
                      {fmt(c.janazah_salah_date)}{c.janazah_salah_time ? ` at ${fmtTime(c.janazah_salah_time)}` : ''}
                    </p>
                  </div>
                </div>
              )}
              {c.burial_date && (
                <div className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-slate-400 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Burial</p>
                    <p className="text-sm font-medium text-gray-900">
                      {fmt(c.burial_date)}{c.burial_time ? ` at ${fmtTime(c.burial_time)}` : ''}
                    </p>
                    {c.burial_location && <p className="text-xs text-gray-400">{c.burial_location}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Family liaison */}
          {(c.family_contact_name || c.family_contact_phone || c.family_contact_email) && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Family liaison</h2>
              <div className="space-y-3">
                <DetailRow label="Contact name" value={c.family_contact_name} />
                <DetailRow label="Phone" value={c.family_contact_phone} />
                <DetailRow label="Email" value={c.family_contact_email} />
              </div>
            </div>
          )}

          {/* Notes */}
          {c.notes && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Liaison notes</h2>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{c.notes}</p>
            </div>
          )}
        </div>

        {/* Edit link */}
        <div className="flex justify-end">
          <Link
            href={`/dashboard/janazah/${c.id}/edit`}
            className="text-xs text-gray-400 hover:text-gray-600 transition flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit case details
          </Link>
        </div>
      </div>
    </div>
  )
}
