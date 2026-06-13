export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import MemberRegistrationForm from '@/components/MemberRegistrationForm'

export default async function JoinPage({ params }: { params: Promise<{ mosqueId: string }> }) {
  const { mosqueId } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('name')
    .eq('user_id', mosqueId)
    .single()

  const mosqueName = profile?.name || 'Your Mosque'

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 2C10 2 8.5 3.5 8 5H4a1 1 0 00-1 1v1a3 3 0 003 3h1v9a1 1 0 001 1h8a1 1 0 001-1v-9h1a3 3 0 003-3V6a1 1 0 00-1-1h-4c-.5-1.5-2-3-4-3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{mosqueName}</h1>
          <p className="text-gray-500 text-sm mt-1">Register as a member of our community</p>
        </div>
        <MemberRegistrationForm mosqueId={mosqueId} mosqueName={mosqueName} />
        <p className="text-center text-xs text-gray-400 mt-4">
          Your details are kept private and will only be seen by mosque administrators.
        </p>
      </div>
    </div>
  )
}
