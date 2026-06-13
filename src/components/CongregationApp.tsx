'use client'

import { useState, useEffect } from 'react'
import MosqueIcon from './MosqueIcon'

const PRAYER_ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const
const PRAYER_ICONS: Record<string, string> = {
  Fajr: '🌙', Sunrise: '🌅', Dhuhr: '☀️', Asr: '🌤️', Maghrib: '🌇', Isha: '🌑',
}
const HIJRI_MONTHS = [
  'Muharram','Safar','Rabīʿ al-Awwal','Rabīʿ al-Thānī',
  'Jumādā al-Ūlā','Jumādā al-Ākhirah','Rajab','Shaʿbān',
  'Ramadān','Shawwāl','Dhū al-Qaʿdah','Dhū al-Ḥijjah',
]

function toHijri(date: Date): string {
  const JD = Math.floor(date.getTime() / 86400000 + 2440587.5)
  const l = JD - 1948440 + 10632
  const n = Math.floor((l - 1) / 10631)
  const ll = l - 10631 * n + 354
  const j = Math.floor((10985 - ll) / 5316) * Math.floor(50 * ll / 17719) +
            Math.floor(ll / 5670) * Math.floor(43 * ll / 15238)
  const ll2 = ll - Math.floor((30 - j) / 15) * Math.floor(17719 * j / 50) -
              Math.floor(j / 16) * Math.floor(15238 * j / 43) + 29
  const m = Math.floor(24 * ll2 / 709)
  const d = ll2 - Math.floor(709 * m / 24)
  const y = 30 * n + j - 30
  return `${d} ${HIJRI_MONTHS[m - 1]} ${y}`
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function getNextPrayer(times: Record<string, string>): string {
  const now = new Date()
  const current = now.getHours() * 60 + now.getMinutes()
  for (const p of PRAYER_ORDER) {
    if (times[p] && timeToMinutes(times[p]) > current) return p
  }
  return 'Fajr'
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
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m`
  return `${mins}:${String(secs).padStart(2, '0')} Minutes`
}

type Announcement = { id: string; title: string; body: string; category: string; created_at: string }
type Event = { id: string; title: string; description: string | null; category: string; start_time: string; end_time: string | null; location: string | null }
type PrayerTimes = Record<string, string> | null
type Drawer = null | 'announcements' | 'events'

const BG = '#3aade4'
const BG_DARK = '#2490c8'
const CARD_BG = 'rgba(255,255,255,0.18)'
const CARD_BORDER = 'rgba(255,255,255,0.3)'
const PATTERN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cg fill='none' stroke='rgba(255,255,255,0.12)' stroke-width='0.8'%3E%3Cpolygon points='30,2 56,18 56,42 30,58 4,42 4,18'/%3E%3Cpolygon points='30,10 50,22 50,38 30,50 10,38 10,22'/%3E%3Cline x1='30' y1='2' x2='30' y2='10'/%3E%3Cline x1='56' y1='18' x2='50' y2='22'/%3E%3Cline x1='56' y1='42' x2='50' y2='38'/%3E%3Cline x1='30' y1='58' x2='30' y2='50'/%3E%3Cline x1='4' y1='42' x2='10' y2='38'/%3E%3Cline x1='4' y1='18' x2='10' y2='22'/%3E%3C/g%3E%3C/svg%3E")`

export default function CongregationApp({
  mosqueName, mosqueId, announcements, events, prayerTimes,
}: {
  mosqueName: string; mosqueId: string; announcements: Announcement[]; events: Event[]; prayerTimes: PrayerTimes
}) {
  const [drawer, setDrawer] = useState<Drawer>(null)
  const [now, setNow] = useState(new Date())
  const [nextPrayer, setNextPrayer] = useState<string>('Fajr')
  const [countdown, setCountdown] = useState('')

  useEffect(() => {
    const tick = () => {
      const n = new Date()
      setNow(n)
      if (prayerTimes) {
        const np = getNextPrayer(prayerTimes)
        setNextPrayer(np)
        if (prayerTimes[np]) setCountdown(getCountdown(prayerTimes[np]))
      }
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [prayerTimes])

  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
  const hijriStr = toHijri(now)
  const tickerText = announcements.length > 0
    ? announcements.map(a => a.title).join('   ✦   ')
    : 'No announcements at this time'

  return (
    <>
      <style>{`
        @keyframes ticker { 0% { transform:translateX(0) } 100% { transform:translateX(-50%) } }
        @keyframes slideIn { from { transform:translateX(-100%) } to { transform:translateX(0) } }
        @keyframes fadeIn  { from { opacity:0 } to { opacity:1 } }
        html, body { background:${BG} !important; margin:0; padding:0; }
      `}</style>

      <div style={{
        minHeight:'100dvh',
        background:`${PATTERN_SVG}, linear-gradient(160deg, ${BG} 0%, ${BG_DARK} 100%)`,
        display:'flex', flexDirection:'column',
        maxWidth:430, margin:'0 auto',
        position:'relative', overflow:'hidden',
        fontFamily:'system-ui,-apple-system,sans-serif', color:'#fff',
      }}>

        {/* ── Header ── */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'52px 20px 12px' }}>
          <button onClick={() => setDrawer(d => d ? null : 'announcements')} style={{ background:'none', border:'none', color:'#fff', cursor:'pointer', padding:4 }}>
            <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <button onClick={() => setDrawer('announcements')} style={{ background:'none', border:'none', color:'#fff', cursor:'pointer', position:'relative', padding:4 }}>
              <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
              </svg>
              {announcements.length > 0 && <span style={{ position:'absolute', top:2, right:2, width:7, height:7, background:'#ef4444', borderRadius:'50%', border:'1.5px solid rgba(58,173,228,0.8)' }}/>}
            </button>
            <button onClick={() => setDrawer('events')} style={{ background:'none', border:'none', color:'#fff', cursor:'pointer', padding:4 }}>
              <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
            </button>
          </div>
        </div>

        {/* ── Mosque name ── */}
        <div style={{ textAlign:'center', padding:'8px 20px 4px' }}>
          <div style={{ display:'flex', justifyContent:'center', marginBottom:8 }}>
            <div style={{ width:48, height:48, background:'rgba(255,255,255,0.2)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <MosqueIcon size={28} />
            </div>
          </div>
          <p style={{ fontSize:'28px', fontWeight:900, letterSpacing:'-0.02em', textShadow:'0 2px 8px rgba(0,0,0,0.15)', margin:0, lineHeight:1.1 }}>{mosqueName}</p>
          <p style={{ fontSize:'11px', fontWeight:600, opacity:0.7, letterSpacing:'0.12em', textTransform:'uppercase', marginTop:4 }}>Community App</p>
        </div>

        {/* ── Dates ── */}
        <div style={{ textAlign:'center', padding:'10px 20px 4px' }}>
          <p style={{ fontWeight:700, fontSize:'15px', margin:0 }}>{dateStr}</p>
          <p style={{ fontWeight:500, fontSize:'13px', opacity:0.8, margin:'3px 0 0' }}>{hijriStr}</p>
        </div>

        {/* ── News ticker ── */}
        <div style={{ margin:'12px 16px 0', display:'flex', alignItems:'center', background:'rgba(255,255,255,0.15)', borderRadius:999, overflow:'hidden', height:34, border:'1px solid rgba(255,255,255,0.25)' }}>
          <div style={{ background:'#ef4444', borderRadius:999, padding:'4px 12px', fontSize:'12px', fontWeight:800, whiteSpace:'nowrap', flexShrink:0, margin:2, height:28, display:'flex', alignItems:'center' }}>
            News
          </div>
          <div style={{ flex:1, overflow:'hidden', height:'100%', display:'flex', alignItems:'center' }}>
            <div style={{ display:'inline-flex', whiteSpace:'nowrap', fontSize:'12px', fontWeight:500, animation:'ticker 28s linear infinite', paddingLeft:'100%' }}>
              {tickerText}&nbsp;&nbsp;&nbsp;✦&nbsp;&nbsp;&nbsp;{tickerText}
            </div>
          </div>
        </div>

        {/* ── Prayer times card ── */}
        <div style={{ flex:1, overflowY:'auto', padding:'12px 16px 120px' }}>
          <div style={{ background:CARD_BG, borderRadius:20, border:`1px solid ${CARD_BORDER}`, backdropFilter:'blur(8px)', overflow:'hidden' }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 80px 80px', padding:'10px 16px', borderBottom:'1px solid rgba(255,255,255,0.15)' }}>
              <div/>
              <div style={{ textAlign:'center', display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <span style={{ fontSize:'9px', fontWeight:700, opacity:0.8, letterSpacing:'0.08em' }}>ADHAN</span>
              </div>
              <div style={{ textAlign:'center', display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                <span style={{ fontSize:'9px', fontWeight:700, opacity:0.8, letterSpacing:'0.08em' }}>JAMAAT</span>
              </div>
            </div>
            {prayerTimes ? PRAYER_ORDER.map((prayer, i) => {
              const time = prayerTimes[prayer]
              if (!time) return null
              const isNext = nextPrayer === prayer
              return (
                <div key={prayer} style={{
                  display:'grid', gridTemplateColumns:'1fr 80px 80px',
                  padding:'12px 16px',
                  background: isNext ? 'rgba(255,255,255,0.18)' : 'transparent',
                  borderTop: i > 0 ? '1px solid rgba(255,255,255,0.1)' : undefined,
                  alignItems:'center',
                }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span style={{ fontSize:'18px', lineHeight:1 }}>{PRAYER_ICONS[prayer]}</span>
                    <div>
                      <p style={{ margin:0, fontWeight: isNext ? 800 : 600, fontSize:'14px' }}>{prayer}</p>
                      {isNext && <p style={{ margin:0, fontSize:'10px', fontWeight:700, color:'rgba(255,255,255,0.65)' }}>Next ●</p>}
                    </div>
                  </div>
                  <p style={{ margin:0, textAlign:'center', fontWeight:700, fontSize:'14px', fontVariantNumeric:'tabular-nums', borderRight:'1px solid rgba(255,255,255,0.15)', paddingRight:8 }}>{time}</p>
                  <p style={{ margin:0, textAlign:'center', fontWeight:700, fontSize:'14px', fontVariantNumeric:'tabular-nums', opacity: prayer === 'Sunrise' ? 0.35 : (isNext ? 1 : 0.55) }}>
                    {prayer === 'Sunrise' ? '—' : time}
                  </p>
                </div>
              )
            }) : (
              <div style={{ padding:'32px 0', textAlign:'center', opacity:0.7 }}>Prayer times unavailable</div>
            )}
          </div>
        </div>

        {/* Powered by */}
        <div style={{ textAlign:'center', paddingBottom:8, opacity:0.4 }}>
          <p style={{ margin:0, fontSize:'10px', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase' }}>Powered by MasjidOS</p>
        </div>

        {/* ── Bottom: next prayer + donate ── */}
        {prayerTimes && nextPrayer && (
          <div style={{
            position:'fixed', bottom:0, left:'50%', transform:'translateX(-50%)',
            width:'100%', maxWidth:430,
            background:`linear-gradient(to top, ${BG_DARK} 60%, transparent)`,
            padding:'16px 24px 36px',
            display:'flex', alignItems:'flex-end', justifyContent:'space-between',
            pointerEvents:'none',
          }}>
            <div style={{ pointerEvents:'auto' }}>
              <p style={{ margin:0, fontWeight:700, fontSize:'17px', opacity:0.85 }}>{nextPrayer} Adhan</p>
              <p style={{ margin:'2px 0', fontWeight:900, fontSize:'38px', lineHeight:1, letterSpacing:'-0.02em', fontVariantNumeric:'tabular-nums' }}>{prayerTimes[nextPrayer]}</p>
              <p style={{ margin:0, fontWeight:600, fontSize:'14px', opacity:0.8 }}>{countdown}</p>
            </div>
            <a href={`/give/${mosqueId}`} style={{
              pointerEvents:'auto',
              width:72, height:72, borderRadius:'50%',
              background:'#fff', display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center', gap:2,
              textDecoration:'none', boxShadow:'0 4px 20px rgba(0,0,0,0.2)', flexShrink:0,
            }}>
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                <path d="M12 21C12 21 3 14.5 3 8.5C3 5.42 5.42 3 8.5 3C10.24 3 11.91 3.81 13 5.08C14.09 3.81 15.76 3 17.5 3C20.58 3 23 5.42 23 8.5" stroke="#e53e3e" strokeWidth="2" strokeLinecap="round"/>
                <path d="M15 14c0 0 1-1 3-1s4 2 4 4-2 4-4 4H9l-3-3" stroke="#3aade4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M6 17l-3-3 3-3" stroke="#3aade4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span style={{ fontSize:'10px', fontWeight:800, color:BG_DARK }}>Donations</span>
            </a>
          </div>
        )}

        {/* ── Sidebar overlay ── */}
        {drawer && (
          <>
            {/* Backdrop */}
            <div
              onClick={() => setDrawer(null)}
              style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', zIndex:40, animation:'fadeIn 0.2s ease' }}
            />
            {/* Drawer panel */}
            <div style={{
              position:'fixed', top:0, left:'50%', transform:'translateX(-50%)',
              width:'82%', maxWidth:320, height:'100dvh',
              background:`linear-gradient(160deg, #2a8fc4 0%, #1a6fa0 100%)`,
              zIndex:50, display:'flex', flexDirection:'column',
              animation:'slideIn 0.25s ease',
              boxShadow:'4px 0 32px rgba(0,0,0,0.3)',
            }}>
              {/* Drawer header */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'52px 20px 16px', borderBottom:'1px solid rgba(255,255,255,0.15)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:32, height:32, background:'rgba(255,255,255,0.2)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <MosqueIcon size={18} />
                  </div>
                  <p style={{ margin:0, fontWeight:800, fontSize:14, color:'#fff' }}>{mosqueName}</p>
                </div>
                <button onClick={() => setDrawer(null)} style={{ background:'none', border:'none', color:'rgba(255,255,255,0.7)', cursor:'pointer', padding:4 }}>
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              {/* Nav items */}
              <div style={{ padding:'12px 12px 0' }}>
                {([
                  { id: 'announcements', label: 'Announcements', badge: announcements.length, icon: (
                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
                  )},
                  { id: 'events', label: 'Events', badge: events.length, icon: (
                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  )},
                ] as { id: Drawer; label: string; badge: number; icon: React.ReactNode }[]).map(item => (
                  <button
                    key={item.id!}
                    onClick={() => setDrawer(item.id)}
                    style={{
                      width:'100%', display:'flex', alignItems:'center', gap:12,
                      padding:'12px 14px', borderRadius:14, marginBottom:4,
                      background: drawer === item.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                      border: drawer === item.id ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
                      color:'#fff', cursor:'pointer', textAlign:'left',
                    }}
                  >
                    <div style={{ opacity:0.85 }}>{item.icon}</div>
                    <span style={{ flex:1, fontWeight:700, fontSize:14 }}>{item.label}</span>
                    {item.badge > 0 && (
                      <span style={{ background:'rgba(255,255,255,0.25)', borderRadius:999, padding:'2px 8px', fontSize:11, fontWeight:700 }}>{item.badge}</span>
                    )}
                  </button>
                ))}

                {/* Mosque map */}
                <a
                  href={`/mosques?from=${mosqueId}`}
                  style={{
                    width:'100%', display:'flex', alignItems:'center', gap:12,
                    padding:'12px 14px', borderRadius:14, marginBottom:4,
                    background:'transparent', border:'1px solid transparent',
                    color:'#fff', textDecoration:'none',
                  }}
                >
                  <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                  <span style={{ flex:1, fontWeight:700, fontSize:14 }}>Find mosques nearby</span>
                  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                </a>

                {/* Donate */}
                <a
                  href={`/give/${mosqueId}`}
                  style={{
                    width:'100%', display:'flex', alignItems:'center', gap:12,
                    padding:'12px 14px', borderRadius:14, marginBottom:4,
                    background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.2)',
                    color:'#fff', textDecoration:'none',
                  }}
                >
                  <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                  </svg>
                  <span style={{ flex:1, fontWeight:700, fontSize:14 }}>Donate</span>
                  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                </a>
              </div>

              {/* Drawer content */}
              <div style={{ flex:1, overflowY:'auto', padding:'16px 12px' }}>
                {drawer === 'announcements' && (
                  <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    <p style={{ margin:'0 0 8px', fontSize:11, fontWeight:700, opacity:0.6, textTransform:'uppercase', letterSpacing:'0.1em' }}>Announcements</p>
                    {announcements.length > 0 ? announcements.map(a => (
                      <div key={a.id} style={{ background:'rgba(255,255,255,0.15)', borderRadius:14, border:'1px solid rgba(255,255,255,0.2)', padding:'12px 14px' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                          <span style={{ fontSize:10, fontWeight:800, background:'rgba(255,255,255,0.2)', borderRadius:999, padding:'2px 8px', letterSpacing:'0.06em' }}>{a.category.toUpperCase()}</span>
                          <span style={{ fontSize:11, opacity:0.6 }}>{new Date(a.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</span>
                        </div>
                        <p style={{ margin:'0 0 4px', fontWeight:800, fontSize:13 }}>{a.title}</p>
                        <p style={{ margin:0, fontSize:12, opacity:0.8, lineHeight:1.5 }}>{a.body}</p>
                      </div>
                    )) : (
                      <p style={{ opacity:0.6, fontSize:13, textAlign:'center', marginTop:20 }}>No announcements at this time</p>
                    )}
                  </div>
                )}

                {drawer === 'events' && (
                  <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    <p style={{ margin:'0 0 8px', fontSize:11, fontWeight:700, opacity:0.6, textTransform:'uppercase', letterSpacing:'0.1em' }}>Upcoming Events</p>
                    {events.length > 0 ? events.map(ev => (
                      <div key={ev.id} style={{ background:'rgba(255,255,255,0.15)', borderRadius:14, border:'1px solid rgba(255,255,255,0.2)', padding:'12px 14px', display:'flex', gap:12 }}>
                        <div style={{ background:'rgba(255,255,255,0.2)', borderRadius:10, padding:'6px 10px', textAlign:'center', flexShrink:0, minWidth:44 }}>
                          <p style={{ margin:0, fontSize:9, fontWeight:800, textTransform:'uppercase', opacity:0.8 }}>{new Date(ev.start_time).toLocaleDateString('en-GB',{month:'short'})}</p>
                          <p style={{ margin:0, fontSize:22, fontWeight:900, lineHeight:1 }}>{new Date(ev.start_time).getDate()}</p>
                        </div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <p style={{ margin:'0 0 3px', fontWeight:800, fontSize:13, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{ev.title}</p>
                          <p style={{ margin:0, fontSize:11, opacity:0.75 }}>
                            {new Date(ev.start_time).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
                            {ev.end_time && ` – ${new Date(ev.end_time).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`}
                            {ev.location && ` · ${ev.location}`}
                          </p>
                          {ev.description && <p style={{ margin:'5px 0 0', fontSize:12, opacity:0.8, lineHeight:1.4 }}>{ev.description}</p>}
                        </div>
                      </div>
                    )) : (
                      <p style={{ opacity:0.6, fontSize:13, textAlign:'center', marginTop:20 }}>No upcoming events</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
