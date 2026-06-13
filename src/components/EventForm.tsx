'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const CATEGORIES = ["Jumu'ah", 'Tarawih', 'Eid', 'Class', 'Community', 'Hall Hire', 'General']
const RECURRENCE = ['Weekly', 'Fortnightly', 'Monthly']

export default function EventForm({
  rooms,
  mosqueId,
}: {
  rooms: { id: string; name: string }[]
  mosqueId: string
}) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('General')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [location, setLocation] = useState('')
  const [capacity, setCapacity] = useState('')
  const [description, setDescription] = useState('')
  const [isRecurring, setIsRecurring] = useState(false)
  const [recurrence, setRecurrence] = useState('Weekly')
  const [roomId, setRoomId] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    const mosque_id = user?.id || mosqueId || null

    // Create the event
    const { data: event, error: eventError } = await supabase.from('events').insert({
      ...(mosque_id ? { mosque_id } : {}),
      title,
      category,
      event_date: date,
      start_time: startTime || null,
      end_time: endTime || null,
      location: location || null,
      capacity: capacity ? parseInt(capacity) : null,
      description: description || null,
      is_recurring: isRecurring,
      recurrence: isRecurring ? recurrence : null,
    }).select().single()

    if (eventError) { setError(eventError.message); setLoading(false); return }

    // Book the room if selected
    if (roomId && startTime && endTime && event) {
      await supabase.from('room_bookings').insert({
        mosque_id,
        room_id: roomId,
        event_id: event.id,
        purpose: title,
        booking_date: date,
        start_time: startTime,
        end_time: endTime,
      })
    }

    setSuccess(true)
    setTitle(''); setCategory('General'); setDate(''); setStartTime(''); setEndTime('')
    setLocation(''); setCapacity(''); setDescription(''); setIsRecurring(false); setRoomId('')
    setTimeout(() => setSuccess(false), 3000)
    router.refresh()
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Event name <span className="text-red-400">*</span>
        </label>
        <input
          type="text" value={title} onChange={e => setTitle(e.target.value)}
          placeholder="e.g. Friday Jumu'ah" required
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Category</label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map(c => (
            <button key={c} type="button" onClick={() => setCategory(c)}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium border transition-all ${
                category === c ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}
            >{c}</button>
          ))}
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Date <span className="text-red-400">*</span>
        </label>
        <input
          type="date" value={date} onChange={e => setDate(e.target.value)} required
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      {/* Time */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Start time</label>
          <input
            type="time" value={startTime} onChange={e => setStartTime(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">End time</label>
          <input
            type="time" value={endTime} onChange={e => setEndTime(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Location */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Location / room</label>
        <input
          type="text" value={location} onChange={e => setLocation(e.target.value)}
          placeholder="e.g. Main Prayer Hall"
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      {/* Room booking */}
      {rooms.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Book a room</label>
          <select
            value={roomId} onChange={e => setRoomId(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
          >
            <option value="">No room booking</option>
            {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
      )}

      {/* Capacity */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Capacity</label>
        <input
          type="number" value={capacity} onChange={e => setCapacity(e.target.value)}
          placeholder="Leave blank for unlimited" min="1"
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description</label>
        <textarea
          value={description} onChange={e => setDescription(e.target.value)}
          placeholder="Optional details..." rows={2}
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Recurring */}
      <label className="flex items-center gap-3 cursor-pointer">
        <div className="relative">
          <input type="checkbox" checked={isRecurring} onChange={e => setIsRecurring(e.target.checked)} className="sr-only peer" />
          <div className="w-5 h-5 border-2 border-gray-300 rounded peer-checked:bg-emerald-600 peer-checked:border-emerald-600 transition-colors flex items-center justify-center">
            {isRecurring && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>}
          </div>
        </div>
        <span className="text-sm text-gray-700 font-medium">Recurring event</span>
      </label>

      {isRecurring && (
        <div className="flex gap-2">
          {RECURRENCE.map(r => (
            <button key={r} type="button" onClick={() => setRecurrence(r)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-all ${
                recurrence === r ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}
            >{r}</button>
          ))}
        </div>
      )}

      {error && <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>}
      {success && (
        <div className="bg-emerald-50 text-emerald-700 text-xs px-3.5 py-2.5 rounded-lg border border-emerald-100 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
          Event created!
        </div>
      )}

      <button type="submit" disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm">
        {loading ? 'Saving…' : 'Create event'}
      </button>
    </form>
  )
}
