import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('stripe_account_id')
    .eq('user_id', user.id)
    .single()

  if (!profile?.stripe_account_id) {
    return NextResponse.json({ onboarded: false })
  }

  const account = await stripe.accounts.retrieve(profile.stripe_account_id)
  const onboarded = account.details_submitted ?? false

  if (onboarded) {
    await supabase
      .from('mosque_profiles')
      .update({ stripe_onboarded: true })
      .eq('user_id', user.id)
  }

  return NextResponse.json({ onboarded })
}
