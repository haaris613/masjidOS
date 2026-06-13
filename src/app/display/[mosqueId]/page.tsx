export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import DisplayScreen from '@/components/DisplayScreen'

async function getPrayerTimes() {
  try {
    const today = new Date()
    const dd = String(today.getDate()).padStart(2, '0')
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const yyyy = today.getFullYear()
    const res = await fetch(
      `https://api.aladhan.com/v1/timingsByCity/${dd}-${mm}-${yyyy}?city=London&country=United+Kingdom&method=2`,
      { next: { revalidate: 3600 } }
    )
    const json = await res.json()
    const t = json.data?.timings
    return {
      Fajr: t?.Fajr,
      Sunrise: t?.Sunrise,
      Dhuhr: t?.Dhuhr,
      Asr: t?.Asr,
      Maghrib: t?.Maghrib,
      Isha: t?.Isha,
    }
  } catch {
    return null
  }
}

export default async function DisplayPage({ params }: { params: Promise<{ mosqueId: string }> }) {
  const { mosqueId } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('name')
    .eq('user_id', mosqueId)
    .single()

  const { data: announcements } = await supabase
    .from('announcements')
    .select('id, title, body, category, created_at')
    .eq('mosque_id', mosqueId)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(5)

  const prayerTimes = await getPrayerTimes()
  const mosqueName = profile?.name || 'Your Mosque'

  return (
    <DisplayScreen
      mosqueName={mosqueName}
      mosqueId={mosqueId}
      announcements={announcements ?? []}
      prayerTimes={prayerTimes}
    />
  )
}
