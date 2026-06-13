export default function MosqueIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" fill="white">
      <rect x="2" y="27.5" width="26" height="2" rx="1"/>
      <rect x="3" y="12" width="2" height="15.5"/>
      <ellipse cx="4" cy="11" rx="1.8" ry="2.2"/>
      <line x1="4" y1="9" x2="4" y2="7" stroke="white" strokeWidth="1" strokeLinecap="round"/>
      <rect x="25" y="12" width="2" height="15.5"/>
      <ellipse cx="26" cy="11" rx="1.8" ry="2.2"/>
      <line x1="26" y1="9" x2="26" y2="7" stroke="white" strokeWidth="1" strokeLinecap="round"/>
      <path d="M6,17 A9,10 0 0,1 24,17 Z"/>
      <rect x="5.5" y="17" width="19" height="2.5" rx="0.5"/>
      <rect x="7" y="19.5" width="16" height="8" rx="0.5"/>
      <line x1="15" y1="8" x2="15" y2="5.5" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
      <circle cx="15" cy="5" r="1.2"/>
      <path d="M12,27.5 L12,23 Q15,20.5 18,23 L18,27.5 Z" fill="#10b981"/>
    </svg>
  )
}
