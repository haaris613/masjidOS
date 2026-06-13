export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import RoomForm from '@/components/RoomForm'

export default async function RoomsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: rooms } = await supabase
    .from('rooms')
    .select('*')
    .order('name')

  const today = new Date().toISOString().split('T')[0]

  const { data: todaysBookings } = await supabase
    .from('room_bookings')
    .select('*, rooms(name)')
    .eq('booking_date', today)
    .order('start_time', { ascending: true })

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Rooms</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage spaces and see what&apos;s booked today</p>
        </div>
        <Link href="/dashboard/events" className="text-xs font-medium text-gray-500 hover:text-gray-800 flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-2 rounded-lg shadow-sm transition">
          ← Back to events
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Add room form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Add a room</h2>
            <RoomForm mosqueId={user?.id ?? ''} />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {/* Today's bookings */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Today&apos;s bookings</h2>
              <span className="text-xs text-gray-400">
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </div>
            {todaysBookings && todaysBookings.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {todaysBookings.map(b => (
                  <div key={b.id} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="w-16 text-center flex-shrink-0">
                      <p className="text-xs font-bold text-gray-900">{(b.start_time as string).slice(0, 5)}</p>
                      <p className="text-[10px] text-gray-400">{(b.end_time as string).slice(0, 5)}</p>
                    </div>
                    <div className="w-px h-8 bg-gray-100 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{b.purpose}</p>
                      <p className="text-xs text-gray-400">{(b.rooms as { name: string })?.name}</p>
                    </div>
                    {b.booked_by && (
                      <span className="text-xs text-gray-400 flex-shrink-0">{b.booked_by}</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-gray-400">Nothing booked today</p>
              </div>
            )}
          </div>

          {/* All rooms */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50">
              <h2 className="text-sm font-semibold text-gray-900">All rooms</h2>
            </div>
            {rooms && rooms.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {rooms.map(r => (
                  <div key={r.id} className="flex items-center gap-4 px-5 py-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{r.name}</p>
                      <p className="text-xs text-gray-400">
                        {r.capacity ? `Capacity: ${r.capacity}` : 'No capacity set'}
                        {r.description ? ` · ${r.description}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-gray-400">No rooms added yet</p>
                <p className="text-xs text-gray-400 mt-1">Add your mosque&apos;s spaces using the form</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
