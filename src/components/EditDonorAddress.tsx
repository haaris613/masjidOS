'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function EditDonorAddress({ donorId, currentAddress, currentPostcode }: {
  donorId: string
  currentAddress: string | null
  currentPostcode: string | null
}) {
  const [open, setOpen] = useState(false)
  const [address, setAddress] = useState(currentAddress ?? '')
  const [postcode, setPostcode] = useState(currentPostcode ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function save() {
    if (!postcode.trim()) return
    setLoading(true)
    setError('')
    const { error: err } = await supabase
      .from('donors')
      .update({ address_line1: address || null, postcode: postcode.toUpperCase().trim() })
      .eq('id', donorId)
    if (err) { setError(err.message); setLoading(false); return }
    setOpen(false)
    setLoading(false)
    router.refresh()
  }

  if (!open) return (
    <button
      onClick={() => setOpen(true)}
      className="text-xs font-semibold text-sky-600 hover:text-sky-700 underline underline-offset-2"
    >
      Add address
    </button>
  )

  return (
    <div className="flex flex-col gap-1.5 min-w-[200px]">
      <input
        type="text"
        value={address}
        onChange={e => setAddress(e.target.value)}
        placeholder="House number & street"
        className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      <input
        type="text"
        value={postcode}
        onChange={e => setPostcode(e.target.value.toUpperCase())}
        placeholder="Postcode *"
        required
        className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      {error && <p className="text-[10px] text-red-500">{error}</p>}
      <div className="flex gap-1.5">
        <button onClick={save} disabled={loading || !postcode.trim()}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold py-1.5 rounded-lg transition">
          {loading ? 'Saving…' : 'Save'}
        </button>
        <button onClick={() => setOpen(false)}
          className="px-2.5 py-1.5 border border-gray-200 text-gray-500 text-xs rounded-lg hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  )
}
