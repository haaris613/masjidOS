'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'deposit_paid', label: 'Deposit paid' },
  { value: 'paid', label: 'Fully paid' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function HireStatusButton({ bookingId, currentStatus }: { bookingId: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function updateStatus(newStatus: string) {
    setLoading(true)
    await supabase.from('hall_hire').update({ payment_status: newStatus }).eq('id', bookingId)
    setStatus(newStatus)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {STATUSES.map(s => (
        <button
          key={s.value}
          onClick={() => updateStatus(s.value)}
          disabled={loading || status === s.value}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
            status === s.value
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200 disabled:opacity-50'
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}
