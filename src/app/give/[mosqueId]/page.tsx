export const dynamic = 'force-dynamic'

import PublicDonationForm from '@/components/PublicDonationForm'
import { createClient } from '@/lib/supabase/server'
import MosqueIcon from '@/components/MosqueIcon'

export default async function PublicGivePage({ params }: { params: Promise<{ mosqueId: string }> }) {
  const { mosqueId } = await params
  const supabase = await createClient()

  // Fetch mosque name from the admin's profile
  const { data: profile } = await supabase
    .from('mosque_profiles')
    .select('name')
    .eq('user_id', mosqueId)
    .single()

  const mosqueName = profile?.name || 'Your Mosque'

  return (
    <div style={{ minHeight:'100dvh', background:'linear-gradient(160deg, #3aade4 0%, #2490c8 100%)', fontFamily:'system-ui,-apple-system,sans-serif' }}>
      <style>{`
        html, body { background: #3aade4 !important; margin:0; padding:0; }
      `}</style>

      {/* Header */}
      <div style={{ padding:'52px 20px 20px', maxWidth:480, margin:'0 auto' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <a href={`/mosque/${mosqueId}`} style={{ background:'rgba(255,255,255,0.2)', border:'none', borderRadius:12, width:36, height:36, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', textDecoration:'none', color:'#fff', flexShrink:0 }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
            </svg>
          </a>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:36, height:36, background:'rgba(255,255,255,0.2)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <MosqueIcon size={20} />
            </div>
            <div>
              <p style={{ margin:0, color:'#fff', fontWeight:800, fontSize:15 }}>{mosqueName}</p>
              <p style={{ margin:0, color:'rgba(255,255,255,0.7)', fontSize:12 }}>Online donations</p>
            </div>
          </div>
        </div>

        <div style={{ marginTop:24, marginBottom:4 }}>
          <h1 style={{ margin:0, color:'#fff', fontSize:26, fontWeight:900, letterSpacing:'-0.02em' }}>Make a donation</h1>
          <p style={{ margin:'6px 0 0', color:'rgba(255,255,255,0.8)', fontSize:13, lineHeight:1.5 }}>
            Your donation goes directly to {mosqueName}. UK taxpayer? Tick Gift Aid — the mosque gets an extra 25% from HMRC free.
          </p>
        </div>
      </div>

      {/* Form card */}
      <div style={{ maxWidth:480, margin:'0 auto', padding:'0 16px 40px' }}>
        <div style={{ background:'#fff', borderRadius:24, overflow:'hidden', boxShadow:'0 8px 40px rgba(0,0,0,0.15)' }}>
          <PublicDonationForm mosqueId={mosqueId} />
        </div>

        {/* Gift Aid info */}
        <div style={{ marginTop:16, background:'rgba(255,255,255,0.15)', borderRadius:16, padding:'14px 16px', border:'1px solid rgba(255,255,255,0.25)' }}>
          <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
            <span style={{ fontSize:18, flexShrink:0 }}>💡</span>
            <div>
              <p style={{ margin:0, color:'#fff', fontWeight:700, fontSize:13 }}>What is Gift Aid?</p>
              <p style={{ margin:'4px 0 0', color:'rgba(255,255,255,0.8)', fontSize:12, lineHeight:1.5 }}>
                A UK government scheme — the mosque reclaims 25p for every £1 you donate at no extra cost to you.
              </p>
            </div>
          </div>
        </div>

        <p style={{ textAlign:'center', color:'rgba(255,255,255,0.5)', fontSize:11, marginTop:20 }}>
          Powered by Mosque OS · Your data is kept private
        </p>
      </div>
    </div>
  )
}
