export default function DisplayLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Scheherazade+New:wght@400;700;900&display=swap" rel="stylesheet" />
      <style>{`
        html, body { margin: 0; padding: 0; overflow: hidden; height: 100%; width: 100%; background: #f0f2f5 !important; }
      `}</style>
      {children}
    </>
  )
}
