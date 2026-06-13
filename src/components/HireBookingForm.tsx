'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Room = { id: string; name: string }

export default function HireBookingForm({ mosqueId, rooms }: { mosqueId: string; rooms: Room[] }) {
  const router = useRouter()
  const supabase = createClient()

  const [hirerName, setHirerName] = useState('')
  const [hirerEmail, setHirerEmail] = useState('')
  const [hirerPhone, setHirerPhone] = useState('')
  const [hirerAddress, setHirerAddress] = useState('')
  const [purpose, setPurpose] = useState('')
  const [roomId, setRoomId] = useState('')
  const [bookingDate, setBookingDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [depositAmount, setDepositAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`

    const { error: err } = await supabase.from('hall_hire').insert({
      mosque_id: mosqueId,
      room_id: roomId || null,
      invoice_number: invoiceNumber,
      hirer_name: hirerName,
      hirer_email: hirerEmail || null,
      hirer_phone: hirerPhone || null,
      hirer_address: hirerAddress || null,
      purpose,
      booking_date: bookingDate,
      start_time: startTime,
      end_time: endTime,
      total_amount: totalAmount ? parseFloat(totalAmount) : 0,
      deposit_amount: depositAmount ? parseFloat(depositAmount) : 0,
      payment_status: 'pending',
      notes: notes || null,
    })

    if (err) {
      setError(err.message)
      setLoading(false)
      return
    }

    router.push('/dashboard/hire')
    router.refresh()
  }

  const inputClass = 'w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
  const labelClass = 'block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5'

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Hirer details */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Hirer details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelClass}>Full name <span className="text-red-400">*</span></label>
            <input type="text" value={hirerName} onChange={e => setHirerName(e.target.value)} required placeholder="e.g. Ahmed Khan" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" value={hirerEmail} onChange={e => setHirerEmail(e.target.value)} placeholder="ahmed@email.com" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input type="tel" value={hirerPhone} onChange={e => setHirerPhone(e.target.value)} placeholder="07700 900000" className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Address</label>
            <input type="text" value={hirerAddress} onChange={e => setHirerAddress(e.target.value)} placeholder="123 High Street, London, E1 6RF" className={inputClass} />
          </div>
        </div>
      </div>

      {/* Booking details */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Booking details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelClass}>Purpose <span className="text-red-400">*</span></label>
            <input type="text" value={purpose} onChange={e => setPurpose(e.target.value)} required placeholder="e.g. Wedding reception, Birthday party" className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Room / Hall</label>
            <select value={roomId} onChange={e => setRoomId(e.target.value)} className={inputClass}>
              <option value="">Select a room (optional)</option>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Date <span className="text-red-400">*</span></label>
            <input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)} required className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass}>Start <span className="text-red-400">*</span></label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>End <span className="text-red-400">*</span></label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className={inputClass} />
            </div>
          </div>
        </div>
      </div>

      {/* Payment */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Payment</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Total hire fee (£)</label>
            <input type="number" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} placeholder="0.00" min="0" step="0.01" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Deposit (£)</label>
            <input type="number" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} placeholder="0.00" min="0" step="0.01" className={inputClass} />
          </div>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className={labelClass}>Notes</label>
        <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any special requirements or notes…" rows={3}
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none" />
      </div>

      {error && <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>}

      <div className="flex gap-3">
        <button type="button" onClick={() => router.back()}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl transition text-sm">
          Cancel
        </button>
        <button type="submit" disabled={loading}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition text-sm">
          {loading ? 'Saving…' : 'Create booking'}
        </button>
      </div>
    </form>
  )
}
