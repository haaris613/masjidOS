export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import HireBookingForm from '@/components/HireBookingForm'

export default async function NewHirePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: rooms } = await supabase.from('rooms').select('id, name').order('name')

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">New hall hire booking</h1>
        <p className="text-sm text-gray-400 mt-0.5">Fill in the hirer details and booking info — an invoice number will be generated automatically</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <HireBookingForm mosqueId={user.id} rooms={rooms ?? []} />
      </div>
    </div>
  )
}
