import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SettingsForm from '@/components/SettingsForm'
import StripeConnectButton from '@/components/StripeConnectButton'
import CopyLinkButton from '@/components/CopyLinkButton'
import { stripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ stripe?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  // When Stripe redirects back after onboarding, verify and save status
  const { stripe: stripeParam } = await searchParams
  if ((stripeParam === 'success' || stripeParam === 'refresh') && profile?.stripe_account_id && !profile?.stripe_onboarded) {
    try {
      const account = await stripe.accounts.retrieve(profile.stripe_account_id)
      if (account.details_submitted) {
        await supabase
          .from('mosque_profiles')
          .update({ stripe_onboarded: true })
          .eq('user_id', user.id)
        // Re-fetch updated profile
        redirect('/dashboard/settings')
      }
    } catch {}
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage your mosque profile and public listing</p>
      </div>

      {/* Public links */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Your public links</h3>
        <div className="space-y-3">
          {[
            { label: 'Congregation app', desc: 'Share with worshippers — prayer times, announcements, events', path: `/mosque/${user.id}` },
            { label: 'Donation page', desc: 'Direct link for online donations with Gift Aid', path: `/give/${user.id}` },
            { label: 'Display screen', desc: 'Open on a TV or monitor in the mosque', path: `/display/${user.id}` },
          ].map(({ label, desc, path }) => {
            const url = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${path}`
            return (
              <div key={path} className="flex items-center justify-between gap-4 py-2 border-b border-gray-50 last:border-0">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <code className="text-xs bg-gray-50 text-gray-500 px-2.5 py-1.5 rounded-lg font-mono hidden sm:block truncate max-w-[160px]">{path}</code>
                  <CopyLinkButton url={url} />
                  <a href={path} target="_blank" rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition">
                    Open →
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <SettingsForm userId={user.id} initial={profile ?? {}} />
      </div>

      <StripeConnectButton
        isConnected={!!profile?.stripe_account_id}
        onboarded={!!profile?.stripe_onboarded}
      />
    </div>
  )
}
