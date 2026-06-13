export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import PrintButton from '@/components/PrintButton'

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: b } = await supabase
    .from('hall_hire')
    .select('*, rooms(name)')
    .eq('id', id)
    .single()

  if (!b) notFound()

  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('name, phone, email, charity_number')
    .eq('user_id', user.id)
    .single()

  const mosqueName = profile?.name || 'Your Mosque'
  const balance = (b.total_amount ?? 0) - (b.deposit_amount ?? 0)
  const issueDate = new Date(b.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const eventDate = new Date(b.booking_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
        }
        body { font-family: Georgia, 'Times New Roman', serif; }
      `}</style>

      {/* Print button */}
      <div className="no-print fixed top-4 right-4 flex gap-2 z-50">
        <a href={`/dashboard/hire/${id}`} className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold px-4 py-2 rounded-lg transition">
          ← Back
        </a>
        <PrintButton />
      </div>

      {/* Invoice */}
      <div className="max-w-2xl mx-auto bg-white p-10 min-h-screen">
        {/* Header */}
        <div className="flex justify-between items-start mb-10">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{mosqueName}</h1>
            {profile?.phone && <p className="text-sm text-gray-500 mt-1">{profile.phone}</p>}
            {profile?.email && <p className="text-sm text-gray-500">{profile.email}</p>}
            {profile?.charity_number && <p className="text-sm text-gray-500">Charity no. {profile.charity_number}</p>}
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">INVOICE</p>
            <p className="text-sm text-gray-500 mt-1">{b.invoice_number}</p>
            <p className="text-sm text-gray-500">Issued: {issueDate}</p>
          </div>
        </div>

        <div className="border-t border-gray-200 mb-8" />

        {/* Bill to */}
        <div className="mb-8">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Bill to</p>
          <p className="font-semibold text-gray-900">{b.hirer_name}</p>
          {b.hirer_address && <p className="text-sm text-gray-600 mt-0.5 whitespace-pre-line">{b.hirer_address}</p>}
          {b.hirer_email && <p className="text-sm text-gray-600">{b.hirer_email}</p>}
          {b.hirer_phone && <p className="text-sm text-gray-600">{b.hirer_phone}</p>}
        </div>

        {/* Line items */}
        <table className="w-full mb-8 text-sm">
          <thead>
            <tr className="border-b-2 border-gray-900">
              <th className="text-left py-2 font-bold text-gray-900">Description</th>
              <th className="text-right py-2 font-bold text-gray-900">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-100">
              <td className="py-3">
                <p className="font-medium text-gray-900">{b.purpose}</p>
                <p className="text-gray-500 text-xs mt-0.5">
                  {(b.rooms as { name: string } | null)?.name && `${(b.rooms as { name: string }).name} · `}
                  {eventDate} · {(b.start_time as string).slice(0,5)} – {(b.end_time as string).slice(0,5)}
                </p>
              </td>
              <td className="py-3 text-right font-medium text-gray-900">£{(b.total_amount ?? 0).toFixed(2)}</td>
            </tr>
            {b.deposit_amount > 0 && (
              <tr className="border-b border-gray-100">
                <td className="py-3 text-gray-500">Deposit received</td>
                <td className="py-3 text-right text-gray-500">−£{b.deposit_amount.toFixed(2)}</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td className="pt-4 font-bold text-gray-900">Balance due</td>
              <td className="pt-4 text-right font-bold text-xl text-gray-900">£{balance.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        {b.notes && (
          <div className="mb-8 bg-gray-50 rounded-lg p-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Notes</p>
            <p className="text-sm text-gray-600">{b.notes}</p>
          </div>
        )}

        <div className="border-t border-gray-200 pt-6 text-center">
          <p className="text-xs text-gray-400">Thank you for booking with {mosqueName}</p>
          {profile?.charity_number && (
            <p className="text-xs text-gray-400 mt-1">Registered charity no. {profile.charity_number}</p>
          )}
        </div>
      </div>
    </>
  )
}
