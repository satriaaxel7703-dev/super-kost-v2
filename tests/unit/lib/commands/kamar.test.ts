// Unit test: lib/commands/kamar (issue 03)
// Tests pure mutations with mocked Supabase.

import { describe, it, expect, vi, beforeEach } from "vitest";

const { createClient, deleteFoto } = vi.hoisted(() => ({
  createClient: vi.fn(),
  deleteFoto: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createClient }));
vi.mock("@/lib/storage/upload", () => ({ deleteFoto }));

const {
  createKamarMutation,
  updateKamarMutation,
  deleteKamarMutation,
  toggleKamarStatusMutation,
} = await import("@/lib/commands/kamar");

const validFields = {
  nama_kamar: "Kamar A",
  harga: 1500000,
  ukuran_panjang: 3.0,
  ukuran_lebar: 3.0,
  include_listrik: false,
  fasilitas_kamar: [] as string[],
  fasilitas_km: [] as string[],
  deskripsi: "Kamar nyaman",
  status: "tersedia" as const,
  foto_kamar: [] as string[],
};

beforeEach(() => {
  vi.clearAllMocks();
});

function makeClient(impl: (table: string) => unknown) {
  return {
    from: (table: string) => impl(table),
  };
}

describe("lib/commands/kamar.createKamarMutation", () => {
  it("returns ok with kamarId when kos belongs to user", async () => {
    const ownershipSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-1" }, error: null }),
      }),
    });
    const insert = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi
          .fn()
          .mockResolvedValue({ data: { id: "kamar-1" }, error: null }),
      }),
    });
    createClient.mockResolvedValue(
      makeClient((t) =>
        t === "kos" ? { select: ownershipSelect } : { insert }
      )
    );

    const result = await createKamarMutation({
      kosId: "kos-1",
      fields: validFields,
      fotoUrls: ["https://x/1.jpg"],
      userId: "user-1",
    });

    expect(result).toEqual({ ok: true, kamarId: "kamar-1" });
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        kos_id: "kos-1",
        foto_kamar: ["https://x/1.jpg"],
      })
    );
  });

  it("returns forbidden when kos belongs to different user", async () => {
    const ownershipSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-other" }, error: null }),
      }),
    });
    createClient.mockResolvedValue(
      makeClient((t) => (t === "kos" ? { select: ownershipSelect } : {}))
    );

    const result = await createKamarMutation({
      kosId: "kos-1",
      fields: validFields,
      fotoUrls: [],
      userId: "user-1",
    });

    expect(result).toEqual({
      ok: false,
      error: "Tidak punya akses ke kos ini.",
      code: "forbidden",
    });
  });

  it("returns kos_not_found when kos doesn't exist", async () => {
    const ownershipSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
      }),
    });
    createClient.mockResolvedValue(
      makeClient((t) => (t === "kos" ? { select: ownershipSelect } : {}))
    );

    const result = await createKamarMutation({
      kosId: "kos-missing",
      fields: validFields,
      fotoUrls: [],
      userId: "user-1",
    });

    expect(result).toEqual({
      ok: false,
      error: "Kos tidak ditemukan.",
      code: "kos_not_found",
    });
  });

  it("returns db_error on insert failure", async () => {
    const ownershipSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-1" }, error: null }),
      }),
    });
    const insert = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi
          .fn()
          .mockResolvedValue({ data: null, error: { message: "boom" } }),
      }),
    });
    createClient.mockResolvedValue(
      makeClient((t) =>
        t === "kos" ? { select: ownershipSelect } : { insert }
      )
    );

    const result = await createKamarMutation({
      kosId: "kos-1",
      fields: validFields,
      fotoUrls: [],
      userId: "user-1",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("boom");
      expect(result.code).toBe("db_error");
    }
  });
});

describe("lib/commands/kamar.updateKamarMutation", () => {
  it("returns ok when ownership + update succeed", async () => {
    const kosSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-1" }, error: null }),
      }),
    });
    const kamarSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue({
          data: { kos_id: "kos-1", foto_kamar: [] },
          error: null,
        }),
      }),
    });
    const update = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    });
    createClient.mockResolvedValue(
      makeClient((t) => {
        if (t === "kos") return { select: kosSelect };
        if (t === "kamar") return { select: kamarSelect, update };
        return {};
      })
    );

    const result = await updateKamarMutation({
      kamarId: "kamar-1",
      fields: validFields,
      fotoUrls: ["https://x/1.jpg"],
      userId: "user-1",
    });

    expect(result).toEqual({ ok: true });
  });

  it("returns forbidden when kamar belongs to different user", async () => {
    const kosSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-other" }, error: null }),
      }),
    });
    const kamarSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue({
          data: { kos_id: "kos-1", foto_kamar: [] },
          error: null,
        }),
      }),
    });
    createClient.mockResolvedValue(
      makeClient((t) => {
        if (t === "kos") return { select: kosSelect };
        if (t === "kamar") return { select: kamarSelect };
        return {};
      })
    );

    const result = await updateKamarMutation({
      kamarId: "kamar-1",
      fields: validFields,
      fotoUrls: [],
      userId: "user-1",
    });

    expect(result).toEqual({
      ok: false,
      error: "Tidak punya akses ke kamar ini.",
      code: "forbidden",
    });
  });
});

describe("lib/commands/kamar.deleteKamarMutation", () => {
  it("returns ok; deletes DB row + cascades storage files", async () => {
    const kosSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-1" }, error: null }),
      }),
    });
    const kamarSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue({
          data: {
            kos_id: "kos-1",
            foto_kamar: ["https://x/kamar/u/1.jpg"],
          },
          error: null,
        }),
      }),
    });
    const del = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    });
    createClient.mockResolvedValue(
      makeClient((t) => {
        if (t === "kos") return { select: kosSelect };
        if (t === "kamar") return { select: kamarSelect, delete: del };
        return {};
      })
    );
    deleteFoto.mockResolvedValue(undefined);

    const result = await deleteKamarMutation({
      kamarId: "kamar-1",
      userId: "user-1",
    });

    expect(result).toEqual({ ok: true });
    expect(deleteFoto).toHaveBeenCalledWith(
      "kamar-foto",
      "https://x/kamar/u/1.jpg"
    );
  });

  it("returns forbidden when kamar belongs to different user", async () => {
    const kosSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-other" }, error: null }),
      }),
    });
    const kamarSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue({
          data: { kos_id: "kos-1", foto_kamar: [] },
          error: null,
        }),
      }),
    });
    createClient.mockResolvedValue(
      makeClient((t) => {
        if (t === "kos") return { select: kosSelect };
        if (t === "kamar") return { select: kamarSelect };
        return {};
      })
    );

    const result = await deleteKamarMutation({
      kamarId: "kamar-1",
      userId: "user-1",
    });

    expect(result).toEqual({
      ok: false,
      error: "Tidak punya akses ke kamar ini.",
      code: "forbidden",
    });
  });
});

function makeKamarMock(responses: Array<{ status: string } | { kos_id: string; foto_kamar: string[] }>) {
  let n = 0
  return {
    select: () => ({
      eq: () => ({
        maybeSingle: async () => {
          const v = responses[n++] ?? null
          return { data: v, error: null }
        },
      }),
    }),
    update: (val: unknown) => ({
      eq: () => ({ error: null, val }),
    }),
  }
}

describe("lib/commands/kamar.toggleKamarStatusMutation", () => {
  it("flips status from tersedia to tidak_tersedia and returns new status", async () => {
    const kosSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-1" }, error: null }),
      }),
    })
    const kamarMock = makeKamarMock([
      { kos_id: "kos-1", foto_kamar: [] }, // assertKamarOwnedBy meta
      { status: "tersedia" }, // toggle status read
    ])
    createClient.mockResolvedValue({
      from: (t: string) => {
        if (t === "kos") return { select: kosSelect }
        if (t === "kamar") return kamarMock
        return {}
      },
    })

    const result = await toggleKamarStatusMutation({
      kamarId: "kamar-1",
      userId: "user-1",
    })

    expect(result).toEqual({ ok: true, status: "tidak_tersedia" })
  })

  it("flips status from tidak_tersedia to tersedia", async () => {
    const kosSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-1" }, error: null }),
      }),
    })
    const kamarMock = makeKamarMock([
      { kos_id: "kos-1", foto_kamar: [] },
      { status: "tidak_tersedia" },
    ])
    createClient.mockResolvedValue({
      from: (t: string) => {
        if (t === "kos") return { select: kosSelect }
        if (t === "kamar") return kamarMock
        return {}
      },
    })

    const result = await toggleKamarStatusMutation({
      kamarId: "kamar-1",
      userId: "user-1",
    })

    expect(result).toEqual({ ok: true, status: "tersedia" })
  })
})
