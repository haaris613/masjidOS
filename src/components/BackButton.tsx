'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function BackButton() {
  const params = useSearchParams()
  const from = params.get('from')
  const href = from ? `/mosque/${from}` : '/'

  return (
    <Link
      href={href}
      className="flex items-center gap-2 text-sm font-semibold text-white bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-xl transition w-fit"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
      Back
    </Link>
  )
}
