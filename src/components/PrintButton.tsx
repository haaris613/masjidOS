'use client'

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
    >
      Print / Save PDF
    </button>
  )
}
