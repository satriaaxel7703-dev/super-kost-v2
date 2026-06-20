import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { geocodeCity } from "@/lib/hooks/use-nominatim"

describe("lib/hooks/use-nominatim.geocodeCity", () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it("returns null lat/lng for empty input without calling fetch", async () => {
    const result = await geocodeCity("")
    expect(result).toEqual({
      latitude: null,
      longitude: null,
      error: null,
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("returns null lat/lng for whitespace-only input", async () => {
    const result = await geocodeCity("   ")
    expect(result).toEqual({
      latitude: null,
      longitude: null,
      error: null,
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("fetches Nominatim with correct params and returns lat/lng", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve([
          {
            display_name: "Bandung, West Java, Java, Indonesia",
            lat: "-6.917464",
            lon: "107.619123",
          },
        ]),
    })

    const result = await geocodeCity("Bandung")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const url = fetchMock.mock.calls[0][0] as string
    expect(url).toContain("nominatim.openstreetmap.org/search")
    expect(url).toContain("format=json")
    expect(url).toContain("limit=1")
    expect(url).toContain("q=Bandung")
    expect(url).toContain("countrycodes=id")
    expect(result).toEqual({
      latitude: -6.917464,
      longitude: 107.619123,
      error: null,
    })
  })

  it("returns error when Nominatim returns empty array", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([]),
    })

    const result = await geocodeCity("Xyzzy")
    expect(result).toEqual({
      latitude: null,
      longitude: null,
      error: "Kota tidak ditemukan.",
    })
  })

  it("throws on HTTP error", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 })

    await expect(geocodeCity("Bandung")).rejects.toThrow(/Nominatim HTTP 500/)
  })
})
