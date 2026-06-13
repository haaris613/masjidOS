import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'
export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let event: any
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Webhook signature invalid' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const session = event.data.object as any
    const meta = session.metadata || {}
    const mosqueId = meta.mosque_id
    const fullName = meta.full_name || 'Anonymous'
    const category = meta.category || 'Sadaqah'
    const notes = meta.notes || ''
    const giftAid = meta.gift_aid === 'true'
    const amount = (session.amount_total ?? 0) / 100
    const email = session.customer_email || undefined

    if (!mosqueId || !amount) return NextResponse.json({ received: true })

    const supabase = await createClient()

    // Upsert donor
    const donorPayload: Record<string, unknown> = {
      mosque_id: mosqueId,
      full_name: fullName,
      email: email ?? null,
    }
    if (giftAid) donorPayload.gift_aid_declared = true

    const { data: donor } = await supabase
      .from('donors')
      .insert(donorPayload)
      .select('id')
      .single()

    // Record donation
    await supabase.from('donations').insert({
      mosque_id: mosqueId,
      donor_id: donor?.id ?? null,
      donor_name: fullName,
      amount,
      gift_aid_eligible: giftAid,
      payment_method: 'online',
      stripe_session_id: session.id,
      notes: [category, notes].filter(Boolean).join(' — ') || null,
    })
  }

  return NextResponse.json({ received: true })
}
