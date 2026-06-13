import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient as createServiceClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  const { mosqueId, amount, category, notes, fullName, email, giftAid } = await req.json()

  if (!mosqueId || !amount || amount < 0.5) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const supabase = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('name')
    .eq('user_id', mosqueId)
    .single()

  const mosqueName = profile?.name || 'the mosque'
  const amountPence = Math.round(amount * 100)
  const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const description = [category, notes].filter(Boolean).join(' — ')

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'gbp',
          unit_amount: amountPence,
          product_data: {
            name: `Donation to ${mosqueName}`,
            description: description || 'Online donation',
          },
        },
        quantity: 1,
      },
    ],
    customer_email: email || undefined,
    metadata: {
      mosque_id: mosqueId,
      full_name: fullName,
      category: category || '',
      notes: notes || '',
      gift_aid: giftAid ? 'true' : 'false',
    },
    success_url: `${origin}/give/${mosqueId}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/give/${mosqueId}`,
  })

  return NextResponse.json({ url: session.url })
}
