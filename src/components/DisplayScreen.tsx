'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { QRCodeSVG } from 'qrcode.react'
import MosqueIcon from './MosqueIcon'

// Surah:Ayah references with fallback text
const AYAHS = [
  { key: '94:6', translation: 'Indeed, with hardship comes ease.', ref: 'Surah Al-Inshirah 94:6', fallback: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا' },
  { key: '2:155', translation: 'And give glad tidings to the patient.', ref: 'Surah Al-Baqarah 2:155', fallback: 'وَبَشِّرِ الصَّابِرِينَ' },
  { key: '2:45', translation: 'Seek help through patience and prayer.', ref: 'Surah Al-Baqarah 2:45', fallback: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ' },
  { key: '2:153', translation: 'Indeed, Allah is with the patient.', ref: 'Surah Al-Baqarah 2:153', fallback: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ' },
  { key: '51:55', translation: 'And remind, for reminding benefits the believers.', ref: 'Surah Adh-Dhariyat 51:55', fallback: 'وَذَكِّرْ فَإِنَّ الذِّكْرَىٰ تَنفَعُ الْمُؤْمِنِينَ' },
  { key: '94:5', translation: 'For indeed, with hardship will be ease.', ref: 'Surah Al-Inshirah 94:5', fallback: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا' },
  { key: '65:2', translation: 'And whoever fears Allah — He will make for him a way out.', ref: 'Surah At-Talaq 65:2', fallback: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا' },
  { key: '3:173', translation: 'Allah is sufficient for us, and He is the best disposer of affairs.', ref: 'Surah Al-Imran 3:173', fallback: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ' },
  { key: '2:286', translation: 'Allah does not burden a soul beyond that it can bear.', ref: 'Surah Al-Baqarah 2:286', fallback: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا' },
  { key: '13:28', translation: 'Verily, in the remembrance of Allah do hearts find rest.', ref: 'Surah Ar-Ra\'d 13:28', fallback: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ' },
]

const REMINDERS = [
  { label: 'Hadith', text: 'The best of people are those who are most beneficial to others.', source: 'Prophet Muhammad ﷺ' },
  { label: 'Hadith', text: 'Whoever believes in Allah and the Last Day, let him speak good or remain silent.', source: 'Prophet Muhammad ﷺ' },
  { label: 'Reminder', text: 'Every act of kindness is a charity.', source: 'Prophet Muhammad ﷺ' },
  { label: 'Hadith', text: 'None of you truly believes until he loves for his brother what he loves for himself.', source: 'Prophet Muhammad ﷺ' },
  { label: 'Reminder', text: 'Smile at your brother — it is an act of charity.', source: 'Prophet Muhammad ﷺ' },
  { label: 'Hadith', text: 'The strong person is not the one who can wrestle others. The strong person is the one who controls himself when he is angry.', source: 'Prophet Muhammad ﷺ' },
  { label: 'Reminder', text: 'Make things easy, do not make things difficult. Give glad tidings and do not drive people away.', source: 'Prophet Muhammad ﷺ' },
]

const PRAYER_ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function getNextPrayer(times: Record<string, string>): string | null {
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  for (const prayer of PRAYER_ORDER) {
    if (times[prayer]) {
      const prayerMinutes = timeToMinutes(times[prayer])
      if (prayerMinutes > currentMinutes) return prayer
    }
  }
  return 'Fajr' // wrap around to next day
}

function getCountdown(timeStr: string): string {
  const now = new Date()
  const [h, m] = timeStr.split(':').map(Number)
  const target = new Date()
  target.setHours(h, m, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)
  const diff = Math.floor((target.getTime() - now.getTime()) / 1000)
  const hrs = Math.floor(diff / 3600)
  const mins = Math.floor((diff % 3600) / 60)
  const secs = diff % 60
  if (hrs > 0) return `${hrs}h ${mins}m`
  return `${mins}m ${String(secs).padStart(2, '0')}s`
}

type Announcement = { id: string; title: string; body: string; category: string; created_at: string }
type PrayerTimes = Record<string, string> | null

export default function DisplayScreen({
  mosqueName,
  mosqueId,
  announcements: initialAnnouncements,
  prayerTimes,
}: {
  mosqueName: string
  mosqueId: string
  announcements: Announcement[]
  prayerTimes: PrayerTimes
}) {
  const [time, setTime] = useState(new Date())
  const [ayahIndex, setAyahIndex] = useState(0)
  const [announcementIndex, setAnnouncementIndex] = useState(0)
  const [announcements, setAnnouncements] = useState(initialAnnouncements)
  const [nextPrayer, setNextPrayer] = useState<string | null>(null)
  const [countdown, setCountdown] = useState('')
  const [page, setPage] = useState<'prayer' | 'ayah'>('prayer')
  const [pageKey, setPageKey] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [uthmaniArabic, setUthmaniArabic] = useState<string>('')
  const [reminderIndex, setReminderIndex] = useState(0)

  useEffect(() => { setMounted(true) }, [])

  // Fetch Uthmani script from AlQuran.cloud whenever ayah changes
  useEffect(() => {
    const ayah = AYAHS[ayahIndex]
    setUthmaniArabic(ayah.fallback)
    fetch(`https://api.alquran.cloud/v1/ayah/${ayah.key}/quran-uthmani`)
      .then(r => r.json())
      .then(d => { if (d?.data?.text) setUthmaniArabic(d.data.text) })
      .catch(() => {})
  }, [ayahIndex])

  // Live clock
  useEffect(() => {
    const t = setInterval(() => {
      const now = new Date()
      setTime(now)
      if (prayerTimes) {
        const np = getNextPrayer(prayerTimes)
        setNextPrayer(np)
        if (np && prayerTimes[np]) setCountdown(getCountdown(prayerTimes[np]))
      }
    }, 1000)
    return () => clearInterval(t)
  }, [prayerTimes])

  // Rotate reminders every 20s
  useEffect(() => {
    const t = setInterval(() => setReminderIndex(i => (i + 1) % REMINDERS.length), 20000)
    return () => clearInterval(t)
  }, [])

  // Flip between pages every 10s — increment key to trigger CSS fade-in animation
  useEffect(() => {
    const t = setInterval(() => {
      setPage(p => {
        if (p === 'prayer') { setAyahIndex(i => (i + 1) % AYAHS.length); return 'ayah' }
        return 'prayer'
      })
      setPageKey(k => k + 1)
    }, 10000)
    return () => clearInterval(t)
  }, [])

  // Rotate announcements every 8s
  useEffect(() => {
    if (announcements.length <= 1) return
    const t = setInterval(() => setAnnouncementIndex(i => (i + 1) % announcements.length), 8000)
    return () => clearInterval(t)
  }, [announcements.length])

  // Refresh announcements every 60s from Supabase
  useEffect(() => {
    const supabase = createClient()
    const t = setInterval(async () => {
      const { data } = await supabase
        .from('announcements')
        .select('id, title, body, category, created_at')
        .eq('mosque_id', mosqueId)
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(5)
      if (data) setAnnouncements(data)
    }, 60000)
    return () => clearInterval(t)
  }, [mosqueId])

  const ayah = AYAHS[ayahIndex]
  const currentAnnouncement = announcements[announcementIndex]

  const dayStr = time.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const timeStr = time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  const NAVY = '#1a2c5b'
  const GOLD = '#d4a017'
  const WHITE = '#ffffff'
  const LIGHT_BG = '#f0f2f5'

  return (
    <div style={{width:'100vw', height:'100vh', display:'flex', flexDirection:'column', overflow:'hidden', background:LIGHT_BG, userSelect:'none', fontFamily:'system-ui, sans-serif'}}>

      {/* ── MAIN AREA — page content with CSS fade on key change ── */}
      <div key={pageKey} style={{flex:1, minHeight:0, padding:'8px', paddingBottom:0, animation:'pageFade 0.6s ease'}}>

        {page === 'prayer' ? (
          /* ── PAGE 1: Masjid Noor style — mosque left, clock+info centre, next prayer right ── */
          <div style={{display:'flex', height:'100%', gap:'8px'}}>

            {/* Left — Mosque + QR */}
            <div style={{width:'290px', flexShrink:0, background:WHITE, borderRadius:'12px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-between', padding:'32px 24px', boxShadow:'0 1px 4px rgba(0,0,0,0.1)'}}>
              <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'12px', textAlign:'center'}}>
                <div style={{width:'72px', height:'72px', background:'#10b981', borderRadius:'18px', display:'flex', alignItems:'center', justifyContent:'center'}}>
                  <MosqueIcon size={40} />
                </div>
                <p style={{fontWeight:900, color:'#111827', fontSize:'22px', lineHeight:1.2}}>{mosqueName}</p>
              </div>
              <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'10px'}}>
                <div style={{padding:'12px', background:WHITE, border:'2px solid #e5e7eb', borderRadius:'14px'}}>
                  <QRCodeSVG
                    value={mounted ? `${window.location.origin}/mosque/${mosqueId}` : `https://mosqueos.com/mosque/${mosqueId}`}
                    size={130} level="M" bgColor="#ffffff" fgColor={NAVY}
                  />
                </div>
                <p style={{fontSize:'11px', fontWeight:800, color:'#6b7280', textTransform:'uppercase', letterSpacing:'0.12em'}}>Scan to Donate</p>
              </div>
            </div>

            {/* Centre — rotating hadith / reminder */}
            <div style={{flex:1, background:NAVY, borderRadius:'12px', display:'flex', flexDirection:'column', overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.2)'}}>
              <div style={{background:GOLD, padding:'14px 40px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0}}>
                <p style={{fontWeight:900, fontSize:'1rem', color:WHITE, textTransform:'uppercase', letterSpacing:'0.22em'}}>{REMINDERS[reminderIndex].label}</p>
              </div>
              <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'40px 72px', textAlign:'center'}}>
                <p style={{fontWeight:900, color:WHITE, lineHeight:1.45, fontSize:'clamp(1.6rem, 3.5vw, 2.8rem)', marginBottom:'32px'}}>
                  &ldquo;{REMINDERS[reminderIndex].text}&rdquo;
                </p>
                <p style={{color:GOLD, fontSize:'1.1rem', fontWeight:700}}>— {REMINDERS[reminderIndex].source}</p>
              </div>
            </div>

            {/* Right — date, clock, next prayer */}
            <div style={{width:'290px', flexShrink:0, background:WHITE, borderRadius:'12px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'20px', padding:'28px 24px', boxShadow:'0 1px 4px rgba(0,0,0,0.1)'}}>
              {/* Date */}
              <p style={{color:'#9ca3af', fontSize:'20px', fontWeight:600, textAlign:'center', lineHeight:1.4, whiteSpace:'nowrap'}}>{dayStr}</p>
              {/* Divider */}
              <div style={{width:'40px', height:'2px', background:GOLD, borderRadius:'2px'}} />
              {/* Clock */}
              <p suppressHydrationWarning style={{fontWeight:900, color:'#111827', fontVariantNumeric:'tabular-nums', lineHeight:1, fontSize:'2.6rem', textAlign:'center', letterSpacing:'-0.02em'}}>{timeStr}</p>
              {/* Divider */}
              <div style={{width:'40px', height:'2px', background:'#e5e7eb', borderRadius:'2px'}} />
              {/* Next prayer */}
              {nextPrayer && prayerTimes?.[nextPrayer] && (
                <div style={{textAlign:'center', width:'100%'}}>
                  <p style={{color:'#9ca3af', fontSize:'11px', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:'8px'}}>Next Prayer</p>
                  <p style={{fontWeight:900, color:'#111827', textTransform:'uppercase', fontSize:'1.8rem', lineHeight:1, marginBottom:'4px'}}>{nextPrayer}</p>
                  <p style={{fontWeight:800, color:NAVY, fontVariantNumeric:'tabular-nums', fontSize:'1.5rem', marginBottom:'14px'}}>{prayerTimes[nextPrayer]}</p>
                  {countdown && (
                    <div style={{background:NAVY, borderRadius:'10px', padding:'10px 16px'}}>
                      <p style={{color:'rgba(255,255,255,0.5)', fontSize:'10px', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'3px'}}>in</p>
                      <p style={{color:WHITE, fontWeight:900, fontSize:'1.5rem', fontVariantNumeric:'tabular-nums'}}>{countdown}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        ) : (
          /* ── PAGE 2: AYAH OF THE MOMENT ── */
          <div style={{height:'100%', background:NAVY, borderRadius:'12px', display:'flex', flexDirection:'column', overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.2)'}}>
            {/* Header */}
            <div style={{background:GOLD, padding:'18px 40px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0}}>
              <p style={{fontWeight:900, fontSize:'1.4rem', color:WHITE, textTransform:'uppercase', letterSpacing:'0.25em'}}>✦ &nbsp; Ayah of the Moment &nbsp; ✦</p>
            </div>
            {/* Ayah content */}
            <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'40px 100px', textAlign:'center'}}>
              <p style={{fontWeight:900, color:WHITE, lineHeight:1.8, marginBottom:'32px', direction:'rtl', fontSize:'clamp(2.8rem, 6vw, 5rem)', fontFamily:'"Scheherazade New", "Noto Naskh Arabic", "Traditional Arabic", serif'}}>
                {uthmaniArabic}
              </p>
              <p style={{color:'rgba(255,255,255,0.88)', fontStyle:'italic', lineHeight:1.6, marginBottom:'16px', fontSize:'clamp(1.2rem, 2.2vw, 1.8rem)'}}>
                &ldquo;{ayah.translation}&rdquo;
              </p>
              <p style={{color:GOLD, fontSize:'1rem', fontWeight:700}}>{ayah.ref}</p>
              <p suppressHydrationWarning style={{color:'rgba(255,255,255,0.2)', fontSize:'0.85rem', marginTop:'32px'}}>{mosqueName} · {timeStr}</p>
            </div>
          </div>
        )}
      </div>

      {/* ── PRAYER TIMES STRIP — always visible ── */}
      <div style={{display:'flex', margin:'8px', borderRadius:'12px', overflow:'hidden', flexShrink:0, background:NAVY, boxShadow:'0 1px 4px rgba(0,0,0,0.2)'}}>
        <div style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'14px 16px', borderRight:'1px solid rgba(255,255,255,0.1)', flexShrink:0}}>
          <p style={{fontSize:'9px', fontWeight:700, color:'rgba(255,255,255,0.35)', textTransform:'uppercase', letterSpacing:'0.1em', whiteSpace:'nowrap'}}>Powered by</p>
          <p style={{fontSize:'12px', fontWeight:900, color:GOLD, whiteSpace:'nowrap'}}>MasjidOS</p>
        </div>
        {PRAYER_ORDER.map((prayer, idx) => {
          const isNext = nextPrayer === prayer
          const t = prayerTimes?.[prayer]
          if (!t) return null
          return (
            <div key={prayer} style={{
              flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
              padding:'14px 8px', textAlign:'center',
              background: isNext ? '#059669' : 'transparent',
              borderRight: idx < PRAYER_ORDER.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none',
            }}>
              <p style={{fontSize:'13px', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.1em', color: isNext ? WHITE : GOLD, marginBottom:'3px'}}>{prayer}</p>
              <p style={{fontSize:'1.3rem', fontWeight:900, color:WHITE, fontVariantNumeric:'tabular-nums'}}>{t}</p>
            </div>
          )
        })}
      </div>

      {/* ── ANNOUNCEMENT TICKER ── */}
      {announcements.length > 0 && (
        <div style={{display:'flex', alignItems:'center', margin:'0 8px 8px', borderRadius:'10px', overflow:'hidden', flexShrink:0, background:NAVY, height:'42px', boxShadow:'0 1px 4px rgba(0,0,0,0.2)'}}>
          <div style={{flexShrink:0, display:'flex', alignItems:'center', padding:'0 16px', background:GOLD, height:'100%'}}>
            <span style={{color:WHITE, fontWeight:900, fontSize:'11px', textTransform:'uppercase', letterSpacing:'0.12em', whiteSpace:'nowrap'}}>📢 Announcements</span>
          </div>
          <div style={{flex:1, overflow:'hidden', height:'100%', display:'flex', alignItems:'center'}}>
            <div style={{display:'inline-flex', alignItems:'center', gap:'56px', whiteSpace:'nowrap', fontSize:'14px', fontWeight:500, animation:'ticker 40s linear infinite', paddingLeft:'100%'}}>
              {[...announcements, ...announcements].map((a, i) => (
                <span key={i} style={{display:'inline-flex', alignItems:'center', gap:'10px'}}>
                  <span style={{color:GOLD, fontWeight:700}}>◆</span>
                  <span style={{fontWeight:700, color:WHITE}}>{a.title}</span>
                  {a.body && <span style={{color:'rgba(255,255,255,0.6)'}}> — {a.body}</span>}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes pageFade {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
