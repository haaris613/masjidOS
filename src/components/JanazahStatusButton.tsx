'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function JanazahStatusButton({ caseId, currentStatus }: { caseId: string; currentStatus: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function toggle() {
    setLoading(true)
    const newStatus = currentStatus === 'active' ? 'completed' : 'active'
    await supabase.from('janazah_cases').update({ status: newStatus }).eq('id', caseId)
    router.refresh()
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`flex-shrink-0 text-xs font-semibold px-3.5 py-2 rounded-lg border transition-all disabled:opacity-50 ${
        currentStatus === 'active'
          ? 'border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-700'
          : 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100'
      }`}
    >
      {loading ? '…' : currentStatus === 'active' ? 'Mark completed' : 'Reopen case'}
    </button>
  )
}
