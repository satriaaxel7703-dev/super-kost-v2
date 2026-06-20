import { describe, it, expect, vi, beforeEach } from "vitest"

const mockGetKosByOwner = vi.fn()
const mockCountKamarByKos = vi.fn()

vi.mock("@/lib/queries/kos", () => ({
  getKosByOwner: mockGetKosByOwner,
}))

vi.mock("@/lib/queries/kamar", () => ({
  countKamarByKos: mockCountKamarByKos,
}))

const { getDashboardStats } = await import("@/lib/queries/dashboard")

beforeEach(() => {
  vi.clearAllMocks()
})

describe("lib/queries/dashboard.getDashboardStats", () => {
  it("returns stats when owner has kos with kamar", async () => {
    mockGetKosByOwner.mockResolvedValue([
      { id: "kos-1", nama_kos: "Kos A" },
    ])
    mockCountKamarByKos
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(2)

    const result = await getDashboardStats()

    expect(result).toEqual({
      totalKos: 1,
      totalKamar: 5,
      tersedia: 3,
      tidakTersedia: 2,
      kosId: "kos-1",
      kosName: "Kos A",
    })
    expect(mockCountKamarByKos).toHaveBeenCalledTimes(3)
    expect(mockCountKamarByKos).toHaveBeenCalledWith("kos-1")
    expect(mockCountKamarByKos).toHaveBeenCalledWith("kos-1", { status: "tersedia" })
    expect(mockCountKamarByKos).toHaveBeenCalledWith("kos-1", { status: "tidak_tersedia" })
  })

  it("returns empty state when owner has no kos", async () => {
    mockGetKosByOwner.mockResolvedValue([])

    const result = await getDashboardStats()

    expect(result).toEqual({
      totalKos: 0,
      totalKamar: 0,
      tersedia: 0,
      tidakTersedia: 0,
      kosId: null,
      kosName: null,
    })
    expect(mockCountKamarByKos).not.toHaveBeenCalled()
  })

  it("returns zero kamar stats when kos has no kamar", async () => {
    mockGetKosByOwner.mockResolvedValue([
      { id: "kos-1", nama_kos: "Kos A" },
    ])
    mockCountKamarByKos
      .mockResolvedValueOnce(0)
      .mockResolvedValueOnce(0)
      .mockResolvedValueOnce(0)

    const result = await getDashboardStats()

    expect(result).toEqual({
      totalKos: 1,
      totalKamar: 0,
      tersedia: 0,
      tidakTersedia: 0,
      kosId: "kos-1",
      kosName: "Kos A",
    })
  })

  it("throws when countKamarByKos fails", async () => {
    mockGetKosByOwner.mockResolvedValue([
      { id: "kos-1", nama_kos: "Kos A" },
    ])
    mockCountKamarByKos.mockRejectedValue(new Error("countKamarByKos: DB error"))

    await expect(getDashboardStats()).rejects.toThrow("countKamarByKos: DB error")
  })
})
