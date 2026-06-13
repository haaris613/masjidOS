'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'

const PRESETS = [
  { label: 'This month', value: 'this_month' },
  { label: 'Last month', value: 'last_month' },
  { label: 'This tax year', value: 'tax_year' },
  { label: 'All time', value: 'all' },
]

export default function ReportsDateFilter() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const current = searchParams.get('range') || 'this_month'

  function setRange(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('range', value)
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex gap-1.5 flex-wrap">
      {PRESETS.map(p => (
        <button
          key={p.value}
          onClick={() => setRange(p.value)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
            current === p.value
              ? 'bg-slate-900 text-white border-slate-900'
              : 'border-gray-200 text-gray-500 hover:border-gray-400'
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}
