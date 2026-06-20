"use client"

import * as React from "react"

export type NominatimResult = {
  displayName: string
  latitude: number
  longitude: number
}

type NominatimRawResult = {
  display_name: string
  lat: string
  lon: string
}

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
const NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse"
const MIN_QUERY_LENGTH = 4
const DEBOUNCE_MS = 600
const LIMIT = 5

export type UseNominatimResult = {
  results: NominatimResult[]
  isLoading: boolean
  error: string | null
}

export function useNominatim(query: string): UseNominatimResult {
  const [results, setResults] = React.useState<NominatimResult[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < MIN_QUERY_LENGTH) {
      // Reset state when query is too short. Async callback below handles
      // the actual fetch + setState lifecycle.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([])
       
      setError(null)
       
      setIsLoading(false)
      return
    }

    let cancelled = false
     
    setIsLoading(true)
     
    setError(null)

    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          format: "json",
          limit: String(LIMIT),
          q: trimmed,
        })
        const res = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
          headers: {
            Accept: "application/json",
          },
        })
        if (!res.ok) {
          throw new Error(`Nominatim HTTP ${res.status}`)
        }
        const data = (await res.json()) as NominatimRawResult[]
        if (cancelled) return
        const mapped: NominatimResult[] = data.map((row) => ({
          displayName: row.display_name,
          latitude: Number(row.lat),
          longitude: Number(row.lon),
        }))
        setResults(mapped)
        setIsLoading(false)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error ? err.message : "Gagal mencari koordinat."
        )
        setResults([])
        setIsLoading(false)
      }
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query])

  return { results, isLoading, error }
}

// ADR-25: reverse geocode untuk auto-fill kota saat marker dipindah di Leaflet.
// Endpoint: /reverse?lat=&lon= → display_name → parseKotaFromAddress().
export function useNominatimReverse(
  latitude: number | null,
  longitude: number | null
): UseNominatimResult {
  const [results, setResults] = React.useState<NominatimResult[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (latitude === null || longitude === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([])
       
      setError(null)
       
      setIsLoading(false)
      return
    }

    let cancelled = false
     
    setIsLoading(true)
     
    setError(null)

    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          format: "json",
          lat: String(latitude),
          lon: String(longitude),
        })
        const res = await fetch(
          `${NOMINATIM_REVERSE_URL}?${params.toString()}`,
          { headers: { Accept: "application/json" } }
        )
        if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`)
        const data = (await res.json()) as NominatimRawResult | undefined
        if (cancelled) return
        if (!data || !data.display_name) {
          setResults([])
          setIsLoading(false)
          return
        }
        setResults([
          {
            displayName: data.display_name,
            latitude: Number(data.lat),
            longitude: Number(data.lon),
          },
        ])
        setIsLoading(false)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error ? err.message : "Gagal reverse geocode."
        )
        setResults([])
        setIsLoading(false)
      }
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [latitude, longitude])

  return { results, isLoading, error }
}

export type GeocodeCityResult = {
  latitude: number | null
  longitude: number | null
  error: string | null
}

export async function geocodeCity(
  cityName: string
): Promise<GeocodeCityResult> {
  const trimmed = cityName.trim()
  if (trimmed.length < 2) {
    return { latitude: null, longitude: null, error: null }
  }

  const params = new URLSearchParams({
    format: "json",
    limit: "1",
    q: trimmed,
    countrycodes: "id",
  })

  const res = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
    headers: { Accept: "application/json" },
  })
  if (!res.ok) {
    throw new Error(`Nominatim HTTP ${res.status}`)
  }

  const data = (await res.json()) as NominatimRawResult[]
  if (data.length === 0) {
    return {
      latitude: null,
      longitude: null,
      error: "Kota tidak ditemukan.",
    }
  }

  return {
    latitude: Number(data[0].lat),
    longitude: Number(data[0].lon),
    error: null,
  }
}

export function useGeocodeCity(
  cityName: string
): GeocodeCityResult & { isLoading: boolean } {
  const [state, setState] = React.useState<
    GeocodeCityResult & { isLoading: boolean }
  >({
    latitude: null,
    longitude: null,
    error: null,
    isLoading: false,
  })

  React.useEffect(() => {
    const trimmed = cityName.trim()
    if (trimmed.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({
        latitude: null,
        longitude: null,
        error: null,
        isLoading: false,
      })
      return
    }

    let cancelled = false
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    const timer = window.setTimeout(async () => {
      try {
        const data = await geocodeCity(trimmed)
        if (cancelled) return
        setState({ ...data, isLoading: false })
      } catch (err) {
        if (cancelled) return
        setState({
          latitude: null,
          longitude: null,
          error:
            err instanceof Error ? err.message : "Gagal geocode kota.",
          isLoading: false,
        })
      }
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [cityName])

  return state
}
