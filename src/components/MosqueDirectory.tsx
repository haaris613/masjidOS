'use client'

import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import BackButton from './BackButton'
import MosqueIcon from './MosqueIcon'
import type { OsmMosque } from '@/app/mosques/page'

const MosqueMap = dynamic(() => import('./MosqueMap'), {
  ssr: false,
  loading: () => (
    <div style={{ width: '100%', height: '100%', minHeight: '500px' }}
      className="bg-gray-100 rounded-xl flex items-center justify-center">
      <p className="text-sm text-gray-400">Loading map…</p>
    </div>
  ),
})

type RegisteredMosque = {
  id: string
  user_id: string
  name: string
  address_line1: string | null
  city: string | null
  postcode: string | null
  description: string | null
  phone: string | null
  lat: number
  lng: number
}

export default function MosqueDirectory({ osm }: { osm: OsmMosque[] }) {
  const registered: RegisteredMosque[] = []
  const [selectedOsm, setSelectedOsm] = useState<OsmMosque | null>(null)
  const [selectedReg, setSelectedReg] = useState<RegisteredMosque | null>(null)
  const [view, setView] = useState<'map' | 'list'>('map')

  const handleOsmSelect = useCallback((m: OsmMosque) => {
    setSelectedOsm(m)
    setSelectedReg(null)
  }, [])

  const handleRegSelect = useCallback((m: RegisteredMosque) => {
    setSelectedReg(m)
    setSelectedOsm(null)
  }, [])

  const clearSelected = () => { setSelectedOsm(null); setSelectedReg(null) }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-slate-900 px-5 py-6 text-white">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <BackButton />
          </div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <MosqueIcon size={20} />
            </div>
            <div>
              <p className="font-bold text-sm leading-none">Mosque OS</p>
              <p className="text-slate-400 text-xs mt-0.5">Find your local mosque</p>
            </div>
          </div>
          <h1 className="text-2xl font-bold">Mosques near you</h1>
          <p className="text-slate-400 text-sm mt-1">{osm.length.toLocaleString()} mosques across the UK</p>
          <div className="flex gap-2 mt-4">
            <button onClick={() => setView('map')}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${view === 'map' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
              Map view
            </button>
            <button onClick={() => setView('list')}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${view === 'list' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
              List view
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-5">
        {view === 'map' ? (
          <div className="flex flex-col lg:flex-row gap-4" style={{ height: '620px' }}>
            <div className="flex-1 rounded-xl overflow-hidden border border-gray-100 shadow-sm bg-white" style={{ minHeight: '400px' }}>
              <MosqueMap registered={registered} osm={osm} onOsmSelect={handleOsmSelect} onRegSelect={handleRegSelect} />
            </div>

            <div className="lg:w-80 flex-shrink-0 overflow-y-auto">
              {selectedOsm ? (
                <OsmDetail mosque={selectedOsm} onClose={clearSelected} />
              ) : selectedReg ? (
                <RegDetail mosque={selectedReg} onClose={clearSelected} />
              ) : (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 h-full flex flex-col items-center justify-center text-center">
                  <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center mb-3">
                    <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-gray-700">Tap a mosque on the map</p>
                  <p className="text-xs text-gray-400 mt-1">to see its details</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {osm.map(mosque => (
              <button key={mosque.id} onClick={() => { setSelectedOsm(mosque); setView('map') }}
                className="w-full bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-left hover:border-emerald-300 transition">
                <p className="text-sm font-semibold text-gray-900">{mosque.name}</p>
                {(mosque.address || mosque.city || mosque.postcode) && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {[mosque.address, mosque.city, mosque.postcode].filter(Boolean).join(', ')}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function OsmDetail({ mosque, onClose }: { mosque: OsmMosque; onClose: () => void }) {
  const fullAddress = [mosque.address, mosque.city, mosque.postcode].filter(Boolean).join(', ')
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mosque.lat},${mosque.lng}`

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-base font-bold text-gray-900 leading-snug">{mosque.name}</h2>
        <button onClick={onClose} className="text-gray-300 hover:text-gray-500 flex-shrink-0 mt-0.5">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-2 text-xs text-gray-600">
        {fullAddress && (
          <div className="flex items-start gap-2">
            <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{fullAddress}</span>
          </div>
        )}
        {mosque.phone && (
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a href={`tel:${mosque.phone}`} className="text-emerald-600 hover:underline">{mosque.phone}</a>
          </div>
        )}
        {mosque.website && (
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
            </svg>
            <a href={mosque.website} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline truncate">{mosque.website.replace(/^https?:\/\//, '')}</a>
          </div>
        )}
        {mosque.capacity && (
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Capacity: {mosque.capacity}</span>
          </div>
        )}
        {mosque.opening_hours && (
          <div className="flex items-start gap-2">
            <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{mosque.opening_hours}</span>
          </div>
        )}
      </div>

      <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
        className="block w-full text-center text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl transition mt-1">
        Open in Google Maps
      </a>
    </div>
  )
}

function RegDetail({ mosque, onClose }: { mosque: RegisteredMosque; onClose: () => void }) {
  return (
    <div className="bg-white rounded-xl border border-emerald-200 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">On Mosque OS</span>
          <h2 className="text-base font-bold text-gray-900 leading-snug mt-1">{mosque.name}</h2>
        </div>
        <button onClick={onClose} className="text-gray-300 hover:text-gray-500 flex-shrink-0">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      {mosque.description && <p className="text-sm text-gray-500 leading-relaxed">{mosque.description}</p>}
      <div className="space-y-2 text-xs text-gray-600">
        {mosque.address_line1 && (
          <div className="flex items-start gap-2">
            <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{mosque.address_line1}{mosque.postcode ? `, ${mosque.postcode}` : ''}</span>
          </div>
        )}
        {mosque.phone && (
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <span>{mosque.phone}</span>
          </div>
        )}
      </div>
      <div className="space-y-2 mt-1">
        <a href={`/mosque/${mosque.user_id}`}
          className="block w-full text-center text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl transition">
          View mosque app
        </a>
        <a href={`/join/${mosque.user_id}`}
          className="block w-full text-center text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl transition">
          Join this mosque
        </a>
      </div>
    </div>
  )
}
