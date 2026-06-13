import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

// POST /api/stripe/connect — create a Stripe Connect onboarding link for the mosque
export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('stripe_account_id, name')
    .eq('user_id', user.id)
    .single()

  let accountId = profile?.stripe_account_id

  // Create a new Express account if not yet connected
  if (!accountId) {
    const account = await stripe.accounts.create({
      type: 'express',
      country: 'GB',
      capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
      business_profile: { mcc: '8661', name: profile?.name || undefined },
    })
    accountId = account.id

    await supabase
      .from('mosque_profiles')
      .update({ stripe_account_id: accountId })
      .eq('user_id', user.id)
  }

  const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const link = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${origin}/dashboard/settings?stripe=refresh`,
    return_url: `${origin}/dashboard/settings?stripe=success`,
    type: 'account_onboarding',
  })

  return NextResponse.json({ url: link.url })
}
