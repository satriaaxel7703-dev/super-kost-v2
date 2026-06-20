// Unit test: lib/queries/kamar.ts → getFeaturedKamar (issue 05)
// Mengambil N kamar terbaru dengan status='tersedia' untuk section "Kamar Pilihan".

import { describe, it, expect, vi, beforeEach } from "vitest";

// Hoisted mocks — chainable query builder
const mockLimit = vi.fn();
const mockOrder = vi.fn();
const mockEq = vi.fn();
const mockSelect = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    from: vi.fn().mockReturnValue({
      select: mockSelect,
    }),
  })),
}));

// Import setelah mock supaya module mengadopsi createClient yang sudah di-mock
const { getFeaturedKamar } = await import("@/lib/queries/kamar");

beforeEach(() => {
  vi.clearAllMocks();
  // Default chain: select(...).eq(...).order(...).limit(...)
  mockSelect.mockReturnValue({ eq: mockEq });
  mockEq.mockReturnValue({ order: mockOrder });
  mockOrder.mockReturnValue({ limit: mockLimit });
});

describe("lib/queries/kamar.getFeaturedKamar", () => {
  it("memilih dari tabel 'kamar' dan memfilter status='tersedia'", async () => {
    const fromFn = vi.fn().mockReturnValue({ select: mockSelect });
    const { createClient } = await import("@/lib/supabase/server");
    vi.mocked(createClient).mockResolvedValueOnce({
      from: fromFn,
    } as never);
    mockSelect.mockReturnValue({ eq: mockEq });
    mockEq.mockReturnValue({ order: mockOrder });
    mockOrder.mockReturnValue({ limit: mockLimit });
    mockLimit.mockResolvedValue({ data: [], error: null });

    await getFeaturedKamar(3);

    expect(fromFn).toHaveBeenCalledWith("kamar");
    expect(mockEq).toHaveBeenCalledWith("status", "tersedia");
  });

  it("order by created_at desc lalu limit(limit)", async () => {
    mockLimit.mockResolvedValue({ data: [], error: null });

    await getFeaturedKamar(3);

    expect(mockOrder).toHaveBeenCalledWith("created_at", { ascending: false });
    expect(mockLimit).toHaveBeenCalledWith(3);
  });

  it("mengembalikan array kosong saat tidak ada kamar tersedia", async () => {
    mockLimit.mockResolvedValue({ data: [], error: null });

    const result = await getFeaturedKamar(3);

    expect(result).toEqual([]);
  });

  it("map row Supabase ke FeaturedKamar shape (dengan join kos)", async () => {
    mockLimit.mockResolvedValue({
      data: [
        {
          id: "k-1",
          nama_kamar: "Kamar A",
          harga: 1500000,
          slug: "kamar-a-abc123",
          foto_kamar: ["https://x/1.jpg", "https://x/2.jpg"],
          include_listrik: true,
          ukuran_panjang: 3.0,
          ukuran_lebar: 3.0,
          deskripsi: "Nyaman",
          kos: { kota: "Bandung", tipe: "putri" },
        },
      ],
      error: null,
    });

    const result = await getFeaturedKamar(3);

    expect(result).toEqual([
      {
        id: "k-1",
        nama_kamar: "Kamar A",
        harga: 1500000,
        slug: "kamar-a-abc123",
        foto_kamar: ["https://x/1.jpg", "https://x/2.jpg"],
        include_listrik: true,
        ukuran_panjang: 3,
        ukuran_lebar: 3,
        deskripsi: "Nyaman",
        kota: "Bandung",
        tipe: "putri",
      },
    ]);
  });

  it("fallback foto_kamar ke [] saat null di row", async () => {
    mockLimit.mockResolvedValue({
      data: [
        {
          id: "k-1",
          nama_kamar: "Kamar A",
          harga: 1000000,
          slug: "kamar-a",
          foto_kamar: null,
          include_listrik: false,
          ukuran_panjang: 2.5,
          ukuran_lebar: 3.0,
          deskripsi: "X",
          kos: { kota: "Jakarta", tipe: "campur" },
        },
      ],
      error: null,
    });

    const result = await getFeaturedKamar(3);

    expect(result[0]?.foto_kamar).toEqual([]);
  });

  it("throw Error saat supabase mengembalikan error", async () => {
    mockLimit.mockResolvedValue({
      data: null,
      error: { message: "DB timeout" },
    });

    await expect(getFeaturedKamar(3)).rejects.toThrow(
      "getFeaturedKamar: DB timeout"
    );
  });

  it("fallback kota & tipe ke 'Unknown' & 'campur' saat join null", async () => {
    mockLimit.mockResolvedValue({
      data: [
        {
          id: "k-1",
          nama_kamar: "Kamar A",
          harga: 1000000,
          slug: "kamar-a",
          foto_kamar: [],
          include_listrik: false,
          ukuran_panjang: 3.0,
          ukuran_lebar: 3.0,
          deskripsi: "X",
          kos: null,
        },
      ],
      error: null,
    });

    const result = await getFeaturedKamar(3);

    expect(result[0]?.kota).toBe("Unknown");
    expect(result[0]?.tipe).toBe("campur");
  });
});

// ============================================================
// Issue 03: owner-facing kamar queries
// ============================================================

vi.mock("@/lib/queries/kamar", async () => {
  const actual = await vi.importActual<typeof import("@/lib/queries/kamar")>(
    "@/lib/queries/kamar"
  )
  return {
    ...actual,
  }
})

import { createClient } from "@/lib/supabase/server"

type Chain = {
  eq: ReturnType<typeof vi.fn>;
  order: ReturnType<typeof vi.fn>;
  limit: ReturnType<typeof vi.fn>;
  maybeSingle: ReturnType<typeof vi.fn>;
}

function makeChain(terminal: { data: unknown; error: unknown; count?: number | null }): Chain {
  const eq = vi.fn()
  const order = vi.fn()
  const limit = vi.fn()
  const maybeSingle = vi.fn()
  const chain = {
    eq,
    order,
    limit,
    maybeSingle,
    then: (resolve: (v: unknown) => void) => resolve(terminal),
  } as unknown as Chain
  eq.mockImplementation(() => chain)
  order.mockImplementation(() => chain)
  limit.mockImplementation(() => chain)
  maybeSingle.mockResolvedValue(terminal)
  return chain
}

function mockClient(terminal: { data: unknown; error: unknown; count?: number | null }) {
  const chain = makeChain(terminal)
  const select = vi.fn().mockReturnValue(chain)
  const from = vi.fn().mockReturnValue({ select })
  vi.mocked(createClient).mockResolvedValue({ from } as never)
  return { chain, select, from }
}

describe("lib/queries/kamar (issue 03)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("listKamarByKos", () => {
    it("returns typed kamar rows filtered by kos_id", async () => {
      mockClient({
        data: [
          {
            id: "k-1",
            kos_id: "kos-1",
            nama_kamar: "Kamar A",
            harga: "1500000",
            ukuran_panjang: "3.0",
            ukuran_lebar: "3.0",
            include_listrik: false,
            fasilitas_kamar: [],
            fasilitas_km: [],
            foto_kamar: [],
            slug: "kamar-a-abc123",
            deskripsi: "nyaman",
            status: "tersedia",
            created_at: "2026-01-01T00:00:00Z",
            updated_at: "2026-01-01T00:00:00Z",
          },
        ],
        error: null,
      })

      const { listKamarByKos } = await import("@/lib/queries/kamar")
      const result = await listKamarByKos("kos-1")

      expect(result).toHaveLength(1)
      expect(result[0]?.id).toBe("k-1")
      expect(result[0]?.harga).toBe(1500000)
      expect(result[0]?.status).toBe("tersedia")
    })

    it("returns [] when no rows", async () => {
      mockClient({ data: null, error: null })
      const { listKamarByKos } = await import("@/lib/queries/kamar")
      const result = await listKamarByKos("kos-empty")
      expect(result).toEqual([])
    })

    it("throws on db error", async () => {
      mockClient({ data: null, error: { message: "boom" } })
      const { listKamarByKos } = await import("@/lib/queries/kamar")
      await expect(listKamarByKos("kos-1")).rejects.toThrow(/boom/)
    })
  })

  describe("getKamarById", () => {
    it("returns null when not found", async () => {
      mockClient({ data: null, error: null })
      const { getKamarById } = await import("@/lib/queries/kamar")
      const result = await getKamarById("k-1")
      expect(result).toBeNull()
    })
  })

  describe("getKamarBySlug", () => {
    it("returns KamarWithKos when found (public detail)", async () => {
      mockClient({
        data: {
          id: "k-1",
          kos_id: "kos-1",
          nama_kamar: "Kamar A",
          harga: "1500000",
          ukuran_panjang: "3.0",
          ukuran_lebar: "3.0",
          include_listrik: false,
          fasilitas_kamar: [],
          fasilitas_km: [],
          foto_kamar: [],
          slug: "kamar-a-abc",
          deskripsi: "nyaman",
          status: "tersedia",
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          kos: {
            id: "kos-1",
            nama_kos: "Kos Mawar",
            kota: "Bandung",
            tipe: "campur",
            wa_pemilik: "081234567890",
          },
        },
        error: null,
      })

      const { getKamarBySlug } = await import("@/lib/queries/kamar")
      const result = await getKamarBySlug("kamar-a-abc")
      expect(result).not.toBeNull()
      expect(result?.nama_kamar).toBe("Kamar A")
      expect(result?.kos.nama_kos).toBe("Kos Mawar")
    })

    it("returns null when not found", async () => {
      mockClient({ data: null, error: null })
      const { getKamarBySlug } = await import("@/lib/queries/kamar")
      expect(await getKamarBySlug("missing")).toBeNull()
    })
  })

  describe("getFeaturedKamar (issue 03, retries with typed kos object)", () => {
    it("returns up to N available kamars ordered by created_at desc", async () => {
      const full = (overrides: Record<string, unknown>) => ({
        id: "k-1",
        kos_id: "kos-1",
        nama_kamar: "A",
        harga: "1000",
        ukuran_panjang: "3",
        ukuran_lebar: "3",
        include_listrik: false,
        fasilitas_kamar: [],
        fasilitas_km: [],
        foto_kamar: [],
        slug: "slug",
        deskripsi: "d",
        status: "tersedia",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        kos: { id: "kos-1", nama_kos: "X", kota: "B", tipe: "campur", wa_pemilik: "08" },
        ...overrides,
      })
      const eq = vi.fn()
      const order = vi.fn()
      const limit = vi.fn()
      const chain = { eq, order, limit }
      eq.mockImplementation(() => chain)
      order.mockImplementation(() => chain)
      limit.mockResolvedValue({ data: [full({ id: "k-1" }), full({ id: "k-2" })], error: null })
      const { createClient } = await import("@/lib/supabase/server")
      vi.mocked(createClient).mockResolvedValue({
        from: () => ({ select: () => chain }),
      } as never)

      const { getFeaturedKamar } = await import("@/lib/queries/kamar")
      const result = await getFeaturedKamar(3)
      expect(result).toHaveLength(2)
      expect(limit).toHaveBeenCalledWith(3)
    })
  })

  describe("countKamarByKos", () => {
    it("returns the count", async () => {
      mockClient({ data: null, error: null, count: 5 })
      const { countKamarByKos } = await import("@/lib/queries/kamar")
      const result = await countKamarByKos("kos-1")
      expect(result).toBe(5)
    })

    it("returns 0 when count is null", async () => {
      mockClient({ data: null, error: null, count: null })
      const { countKamarByKos } = await import("@/lib/queries/kamar")
      const result = await countKamarByKos("kos-empty")
      expect(result).toBe(0)
    })
  })
})

// ============================================================
// Issue 06: public kamar list with filters
// ============================================================

type ListPublicKamarChain = {
  eq: ReturnType<typeof vi.fn>
  gte: ReturnType<typeof vi.fn>
  lte: ReturnType<typeof vi.fn>
  order: ReturnType<typeof vi.fn>
}

function mockPublicKamarClient(terminal: {
  data: unknown
  error: unknown
}): { chain: ListPublicKamarChain; select: ReturnType<typeof vi.fn>; from: ReturnType<typeof vi.fn> } {
  const chain = {
    eq: vi.fn(),
    gte: vi.fn(),
    lte: vi.fn(),
    order: vi.fn().mockResolvedValue(terminal),
  } satisfies ListPublicKamarChain
  for (const key of ["eq", "gte", "lte"] as const) {
    chain[key].mockImplementation(() => chain)
  }
  const select = vi.fn().mockReturnValue(chain)
  const from = vi.fn().mockReturnValue({ select })
  vi.mocked(createClient).mockResolvedValue({ from } as never)
  return { chain, select, from }
}

describe("lib/queries/kamar.listPublicKamar (issue 06)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("selects from kamar with status=tersedia when no filters", async () => {
    const { chain, from, select } = mockPublicKamarClient({
      data: [],
      error: null,
    })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    await listPublicKamar()

    expect(from).toHaveBeenCalledWith("kamar")
    expect(select).toHaveBeenCalled()
    expect(chain.eq).toHaveBeenCalledWith("status", "tersedia")
    expect(chain.order).toHaveBeenCalledWith("created_at", {
      ascending: false,
    })
  })

  it("applies tipe filter via kos.tipe", async () => {
    const { chain } = mockPublicKamarClient({ data: [], error: null })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    await listPublicKamar({ tipe: "putra" })

    expect(chain.eq).toHaveBeenCalledWith("status", "tersedia")
    expect(chain.eq).toHaveBeenCalledWith("kos.tipe", "putra")
  })

  it("applies kota filter via kos.kota", async () => {
    const { chain } = mockPublicKamarClient({ data: [], error: null })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    await listPublicKamar({ kota: "Bandung" })

    expect(chain.eq).toHaveBeenCalledWith("status", "tersedia")
    expect(chain.eq).toHaveBeenCalledWith("kos.kota", "Bandung")
  })

  it("applies hargaMin filter", async () => {
    const { chain } = mockPublicKamarClient({ data: [], error: null })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    await listPublicKamar({ hargaMin: 1_000_000 })

    expect(chain.gte).toHaveBeenCalledWith("harga", 1_000_000)
  })

  it("applies hargaMax filter", async () => {
    const { chain } = mockPublicKamarClient({ data: [], error: null })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    await listPublicKamar({ hargaMax: 3_000_000 })

    expect(chain.lte).toHaveBeenCalledWith("harga", 3_000_000)
  })

  it("applies all filters simultaneously", async () => {
    const { chain } = mockPublicKamarClient({ data: [], error: null })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    await listPublicKamar({
      tipe: "putri",
      hargaMin: 500_000,
      hargaMax: 3_000_000,
      kota: "Jakarta",
    })

    expect(chain.eq).toHaveBeenCalledWith("status", "tersedia")
    expect(chain.eq).toHaveBeenCalledWith("kos.tipe", "putri")
    expect(chain.eq).toHaveBeenCalledWith("kos.kota", "Jakarta")
    expect(chain.gte).toHaveBeenCalledWith("harga", 500_000)
    expect(chain.lte).toHaveBeenCalledWith("harga", 3_000_000)
  })

  it("maps rows to PublicKamarListItem with kos join", async () => {
    const { chain } = mockPublicKamarClient({
      data: [
        {
          id: "k-1",
          nama_kamar: "Kamar A",
          harga: 1_500_000,
          slug: "kamar-a-abc",
          foto_kamar: ["https://x/1.jpg"],
          include_listrik: true,
          ukuran_panjang: "3.0",
          ukuran_lebar: "3.0",
          deskripsi: "Nyaman",
          kos: { nama_kos: "Kos Mawar", kota: "Bandung", tipe: "putri" },
        },
      ],
      error: null,
    })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    const result = await listPublicKamar()

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      id: "k-1",
      nama_kamar: "Kamar A",
      harga: 1_500_000,
      slug: "kamar-a-abc",
      foto_kamar: ["https://x/1.jpg"],
      include_listrik: true,
      ukuran_panjang: 3,
      ukuran_lebar: 3,
      deskripsi: "Nyaman",
      nama_kos: "Kos Mawar",
      kota: "Bandung",
      tipe: "putri",
    })
  })

  it("returns [] when no rows", async () => {
    mockPublicKamarClient({ data: null, error: null })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    const result = await listPublicKamar()
    expect(result).toEqual([])
  })

  it("throws on DB error", async () => {
    mockPublicKamarClient({
      data: null,
      error: { message: "connection failed" },
    })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    await expect(listPublicKamar()).rejects.toThrow(
      "listPublicKamar: connection failed"
    )
  })

  it("fallback foto_kamar to [] when null", async () => {
    mockPublicKamarClient({
      data: [
        {
          id: "k-1",
          nama_kamar: "A",
          harga: 1_000_000,
          slug: "a",
          foto_kamar: null,
          include_listrik: false,
          ukuran_panjang: "2",
          ukuran_lebar: "3",
          deskripsi: "d",
          kos: { nama_kos: "X", kota: "Y", tipe: "campur" },
        },
      ],
      error: null,
    })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    const result = await listPublicKamar()
    expect(result[0]?.foto_kamar).toEqual([])
  })

  it("fallback nama_kos, kota, tipe when kos join returns null", async () => {
    mockPublicKamarClient({
      data: [
        {
          id: "k-1",
          nama_kamar: "A",
          harga: 1_000_000,
          slug: "a",
          foto_kamar: [],
          include_listrik: false,
          ukuran_panjang: "2",
          ukuran_lebar: "3",
          deskripsi: "d",
          kos: null,
        },
      ],
      error: null,
    })
    const { listPublicKamar } = await import("@/lib/queries/kamar")
    const result = await listPublicKamar()
    expect(result[0]?.nama_kos).toBe("Unknown")
    expect(result[0]?.kota).toBe("Unknown")
    expect(result[0]?.tipe).toBe("campur")
  })
})

// ============================================================
// Issue 07: public kamar detail — getSimilarKamar query
// ============================================================

const SIMILAR_KOS_FIELDS = {
  id: "kos-1",
  nama_kos: "Kos Mawar",
  kota: "Bandung",
  tipe: "campur" as const,
  wa_pemilik: "081234567890",
  alamat: "Jl Anggrek No 5",
  latitude: -6.9175,
  longitude: 107.6191,
  fasilitas_umum: ["WiFi", "Parkir Motor"],
  peraturan_lainnya: ["Jam malam"],
  nama_pemilik: "Siti",
}

function makeSimilarRow(id: string, kosId: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    kos_id: kosId,
    nama_kamar: `Kamar ${id}`,
    harga: "1000000",
    ukuran_panjang: "3.0",
    ukuran_lebar: "3.0",
    include_listrik: false,
    fasilitas_kamar: [],
    fasilitas_km: [],
    foto_kamar: [],
    slug: `kamar-${id}`,
    deskripsi: "nyaman",
    status: "tersedia",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    kos: SIMILAR_KOS_FIELDS,
    ...overrides,
  }
}

function buildChain(methods: string[], terminal: { data: unknown; error: unknown }) {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {}
  chain.limit = vi.fn()
  for (const m of methods) {
    chain[m] = vi.fn()
  }
  for (const m of Object.values(chain)) {
    m.mockImplementation(() => chain)
  }
  chain.limit.mockResolvedValue(terminal)
  if (chain.maybeSingle) {
    chain.maybeSingle.mockResolvedValue(terminal)
  }
  return chain as { limit: ReturnType<typeof vi.fn>; [k: string]: ReturnType<typeof vi.fn> }
}

function mockSimilarClient(
  firstResult: { data: unknown; error: unknown },
  secondResult: { data: unknown; error: unknown }
) {
  const firstChain = buildChain(["eq", "neq", "order"], firstResult)
  const secondChain = buildChain(["eq", "not", "order"], secondResult)

  let selectCalls = 0
  const select = vi.fn().mockImplementation(() => {
    selectCalls++
    return selectCalls === 1 ? firstChain : secondChain
  })

  const from = vi.fn().mockReturnValue({ select })
  vi.mocked(createClient).mockResolvedValue({ from } as never)

  return { firstChain, secondChain, select, from, selectCalls: () => selectCalls }
}

describe("lib/queries/kamar.getSimilarKamar (issue 07)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns kamar from same kos when kos has enough", async () => {
    const rows3 = [makeSimilarRow("k-2", "kos-1"), makeSimilarRow("k-3", "kos-1"), makeSimilarRow("k-4", "kos-1")]
    const { firstChain, secondChain } = mockSimilarClient(
      { data: rows3, error: null },
      { data: [], error: null }
    )

    const { getSimilarKamar } = await import("@/lib/queries/kamar")
    const result = await getSimilarKamar("k-1", "kos-1", "campur", "Bandung", 3)

    expect(result).toHaveLength(3)
    expect(firstChain.eq).toHaveBeenCalledWith("kos_id", "kos-1")
    expect(firstChain.neq).toHaveBeenCalledWith("id", "k-1")
    expect(firstChain.eq).toHaveBeenCalledWith("status", "tersedia")
    // Second query should NOT be called (we already have 3)
    expect(secondChain.limit).not.toHaveBeenCalled()
  })

  it("falls back to tipe+kota when same kos has fewer than limit", async () => {
    const rows1 = [makeSimilarRow("k-2", "kos-1")]
    const fallbackRows = [
      makeSimilarRow("k-10", "kos-2", { kos: { ...SIMILAR_KOS_FIELDS, id: "kos-2" } }),
      makeSimilarRow("k-11", "kos-2", { kos: { ...SIMILAR_KOS_FIELDS, id: "kos-2" } }),
    ]
    const { firstChain, secondChain } = mockSimilarClient(
      { data: rows1, error: null },
      { data: fallbackRows, error: null }
    )

    const { getSimilarKamar } = await import("@/lib/queries/kamar")
    const result = await getSimilarKamar("k-1", "kos-1", "campur", "Bandung", 3)

    expect(result).toHaveLength(3)
    expect(firstChain.limit).toHaveBeenCalledWith(3)
    expect(secondChain.limit).toHaveBeenCalledWith(2)
    expect(secondChain.eq).toHaveBeenCalledWith("kos.tipe", "campur")
    expect(secondChain.eq).toHaveBeenCalledWith("kos.kota", "Bandung")
    expect(secondChain.not).toHaveBeenCalledWith("id", "in", expect.stringContaining("k-1"))
  })

  it("returns empty array when no similar kamar found", async () => {
    mockSimilarClient({ data: [], error: null }, { data: [], error: null })

    const { getSimilarKamar } = await import("@/lib/queries/kamar")
    const result = await getSimilarKamar("k-1", "kos-1", "campur", "Bandung", 3)

    expect(result).toEqual([])
  })

  it("returns fewer than limit when not enough similar exist", async () => {
    mockSimilarClient({ data: [], error: null }, { data: [makeSimilarRow("k-10", "kos-2")], error: null })

    const { getSimilarKamar } = await import("@/lib/queries/kamar")
    const result = await getSimilarKamar("k-1", "kos-1", "campur", "Bandung", 3)

    expect(result).toHaveLength(1)
  })

  it("throws on DB error in first query", async () => {
    mockSimilarClient(
      { data: null, error: { message: "first error" } },
      { data: [], error: null }
    )

    const { getSimilarKamar } = await import("@/lib/queries/kamar")
    await expect(getSimilarKamar("k-1", "kos-1", "campur", "Bandung", 3)).rejects.toThrow(
      "getSimilarKamar: first error"
    )
  })

  it("throws on DB error in fallback query", async () => {
    mockSimilarClient(
      { data: [makeSimilarRow("k-2", "kos-1")], error: null },
      { data: null, error: { message: "fallback error" } }
    )

    const { getSimilarKamar } = await import("@/lib/queries/kamar")
    await expect(getSimilarKamar("k-1", "kos-1", "campur", "Bandung", 3)).rejects.toThrow(
      "getSimilarKamar: fallback error"
    )
  })

  it("maps rows to KamarWithKos shape with all kos fields", async () => {
    const row = makeSimilarRow("k-2", "kos-1")
    mockSimilarClient({ data: [row], error: null }, { data: [], error: null })

    const { getSimilarKamar } = await import("@/lib/queries/kamar")
    const [result] = await getSimilarKamar("k-1", "kos-1", "campur", "Bandung", 3)

    expect(result?.id).toBe("k-2")
    expect(result?.kos.nama_kos).toBe("Kos Mawar")
    expect(result?.kos.alamat).toBe("Jl Anggrek No 5")
    expect(result?.kos.latitude).toBe(-6.9175)
    expect(result?.kos.longitude).toBe(107.6191)
    expect(result?.kos.fasilitas_umum).toEqual(["WiFi", "Parkir Motor"])
    expect(result?.kos.peraturan_lainnya).toEqual(["Jam malam"])
    expect(result?.kos.nama_pemilik).toBe("Siti")
  })
})
