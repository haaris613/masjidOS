'use client'

import { MapContainer, TileLayer, CircleMarker, Marker, Tooltip, useMap } from 'react-leaflet'
import { useEffect } from 'react'
import L from 'leaflet'
import type { OsmMosque } from '@/app/mosques/page'

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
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

function AutoLocate() {
  const map = useMap()
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      pos => map.setView([pos.coords.latitude, pos.coords.longitude], 13),
      () => {}
    )
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

const regIcon = L.divIcon({
  className: '',
  html: `<div style="width:20px;height:20px;background:#10b981;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
})

export default function MosqueMap({
  registered,
  osm,
  onOsmSelect,
  onRegSelect,
}: {
  registered: RegisteredMosque[]
  osm: OsmMosque[]
  onOsmSelect: (m: OsmMosque) => void
  onRegSelect: (m: RegisteredMosque) => void
}) {
  return (
    <MapContainer
      center={[53.5, -2.0]}
      zoom={6}
      style={{ width: '100%', height: '100%', minHeight: '500px' }}
      scrollWheelZoom
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='© <a href="https://openstreetmap.org">OpenStreetMap</a> © <a href="https://carto.com">CARTO</a>'
        maxZoom={19}
      />
      <AutoLocate />

      {osm.map(m => (
        <CircleMarker
          key={m.id}
          center={[m.lat, m.lng]}
          radius={7}
          pathOptions={{ fillColor: '#10b981', color: '#fff', weight: 2, fillOpacity: 0.85 }}
          eventHandlers={{ click: () => onOsmSelect(m) }}
        >
          <Tooltip direction="top" sticky>{m.name}</Tooltip>
        </CircleMarker>
      ))}

      {registered.map(m => (
        <Marker
          key={m.id}
          position={[m.lat, m.lng]}
          icon={regIcon}
          eventHandlers={{ click: () => onRegSelect(m) }}
        >
          <Tooltip direction="top"><strong>{m.name}</strong> · On Mosque OS</Tooltip>
        </Marker>
      ))}
    </MapContainer>
  )
}
