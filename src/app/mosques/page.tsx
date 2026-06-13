import MosqueDirectory from '@/components/MosqueDirectory'
import fs from 'fs'
import path from 'path'

export const dynamic = 'force-dynamic'

const CACHE_FILE = path.join(process.cwd(), '.mosque-cache.json')
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 1 week

export type OsmMosque = {
  id: string
  lat: number
  lng: number
  name: string
  address?: string
  postcode?: string
  city?: string
  phone?: string
  website?: string
  capacity?: string
  opening_hours?: string
}

function readCache(ignoreExpiry = false): OsmMosque[] | null {
  try {
    const raw = fs.readFileSync(CACHE_FILE, 'utf-8')
    const { ts, data } = JSON.parse(raw)
    if (!data || data.length === 0) return null
    if (ignoreExpiry || Date.now() - ts < CACHE_TTL_MS) return data
  } catch {}
  return null
}

function writeCache(data: OsmMosque[]) {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify({ ts: Date.now(), data }))
  } catch {}
}

type OverpassElement = {
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

function mapElement(el: OverpassElement): OsmMosque | null {
  const lat = el.lat ?? el.center?.lat ?? 0
  const lng = el.lon ?? el.center?.lon ?? 0
  if (!lat || !lng) return null

  const t = el.tags ?? {}
  const name = t['name:en'] || t['name'] || ''
  if (!name) return null

  const houseNumber = t['addr:housenumber'] || ''
  const street = t['addr:street'] || ''
  const address = [houseNumber, street].filter(Boolean).join(' ') || undefined

  return {
    id: String(el.id),
    lat,
    lng,
    name,
    address,
    postcode: t['addr:postcode'] || undefined,
    city: t['addr:city'] || t['addr:town'] || undefined,
    phone: t['phone'] || t['contact:phone'] || undefined,
    website: t['website'] || t['contact:website'] || undefined,
    capacity: t['capacity'] || undefined,
    opening_hours: t['opening_hours'] || undefined,
  }
}

async function getUKMosques(): Promise<OsmMosque[]> {
  const cached = readCache()
  if (cached) {
    console.log(`Mosques: serving ${cached.length} from disk cache`)
    return cached
  }

  // UK bounding box. Fetch:
  // 1. places of worship with religion=muslim
  // 2. community_centres with religion=muslim
  // 3. anything named "mosque", "masjid", or "islamic centre"
  const bbox = '49.9,-8.2,60.9,1.8'
  const query = `[out:json][timeout:60];
(
  node["amenity"="place_of_worship"]["religion"="muslim"](${bbox});
  way["amenity"="place_of_worship"]["religion"="muslim"](${bbox});
  node["amenity"="community_centre"]["religion"="muslim"](${bbox});
  way["amenity"="community_centre"]["religion"="muslim"](${bbox});
  node["amenity"="community_centre"][~"^name$"~"mosque|masjid|islamic|muslim",i](${bbox});
  way["amenity"="community_centre"][~"^name$"~"mosque|masjid|islamic|muslim",i](${bbox});
);
out center tags 3000;`

  try {
    const endpoints = [
      'https://overpass.openstreetmap.fr/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
      'https://overpass-api.de/api/interpreter',
    ]
    let res: Response | null = null
    for (const url of endpoints) {
      res = await fetch(url, {
        method: 'POST',
        headers: {
          'Accept': '*/*',
          'User-Agent': 'MosqueOS/1.0',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'data=' + encodeURIComponent(query),
        cache: 'no-store',
      })
      if (res.ok) break
      console.warn(`Overpass ${url} returned ${res.status}, trying next`)
    }
    if (!res || !res.ok) {
      console.error('All Overpass endpoints failed, serving stale cache')
      return readCache(true) ?? []
    }

    const json = await res.json()
    const mosques = (json.elements as OverpassElement[])
      .map(mapElement)
      .filter((m): m is OsmMosque => m !== null)

    // deduplicate by id
    const seen = new Set<string>()
    const unique = mosques.filter(m => {
      if (seen.has(m.id)) return false
      seen.add(m.id)
      return true
    })

    if (unique.length === 0) {
      console.warn('Mosques: got 0 results, serving stale cache if available')
      return readCache(true) ?? []
    }
    console.log(`Mosques: fetched ${unique.length} from Overpass, writing cache`)
    writeCache(unique)
    return unique
  } catch (e) {
    console.error('Overpass exception:', e)
    return readCache(true) ?? []
  }
}

export default async function MosquesPage() {
  const mosques = await getUKMosques()
  return <MosqueDirectory osm={mosques} />
}
