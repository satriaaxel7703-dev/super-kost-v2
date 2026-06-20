// Unit test: components/features/dashboard/kamar/actions.ts (Server Action).
// Tests behavior of submitKamarForm (auth, db errors, upload ordering).

import { describe, it, expect, vi, beforeEach } from "vitest";

const { requirePemilik, createClient, uploadFotoBatch, deleteFoto } = vi.hoisted(
  () => ({
    requirePemilik: vi.fn(),
    createClient: vi.fn(),
    uploadFotoBatch: vi.fn(),
    deleteFoto: vi.fn(),
  })
);

vi.mock("@/lib/supabase/server", () => ({ requirePemilik, createClient }));
vi.mock("@/lib/storage/upload", () => ({ uploadFotoBatch, deleteFoto }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const { submitKamarForm } = await import(
  "@/components/features/dashboard/kamar/actions"
);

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

function createMockFile(name: string, type: string): File {
  return new File(["x"], name, { type });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("components/features/dashboard/kamar/actions.submitKamarForm", () => {
  it("mode create: returns ok with kamarId; uploads after insert", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });
    const kosSelect = vi.fn().mockReturnValue({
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
    // kamar.select for assertKamarOwnedBy inside updateKamarMutation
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
    createClient.mockResolvedValue({
      from: (t: string) => {
        if (t === "kos") return { select: kosSelect };
        if (t === "kamar") return { insert, update, select: kamarSelect };
        return {};
      },
    });

    uploadFotoBatch.mockResolvedValue([
      { id: "f-1", url: "https://x/kamar/u/kamar-1/a.jpg" },
    ]);

    const result = await submitKamarForm({
      mode: "create",
      kosId: "kos-1",
      fields: validFields,
      fotoItems: [{ id: "f-1", file: createMockFile("a.jpg", "image/jpeg") }],
    });

    expect(result).toEqual({ ok: true, kamarId: "kamar-1" });
    expect(uploadFotoBatch).toHaveBeenCalledWith({
      bucket: "kamar-foto",
      ownerId: "user-1",
      kamarId: "kamar-1",
      items: [{ id: "f-1", file: expect.any(File) }],
    });
  });

  it("returns error when requirePemilik returns unauthenticated", async () => {
    requirePemilik.mockResolvedValue({
      ok: false,
      error: "Belum terautentikasi.",
      code: "unauthenticated",
    });

    const result = await submitKamarForm({
      mode: "create",
      kosId: "kos-1",
      fields: validFields,
      fotoItems: [],
    });

    expect(result).toEqual({ ok: false, error: "Belum terautentikasi." });
    expect(createClient).not.toHaveBeenCalled();
  });

  it("returns error when requirePemilik returns forbidden", async () => {
    requirePemilik.mockResolvedValue({
      ok: false,
      error: "Hanya pemilik yang dapat melakukan aksi ini.",
      code: "forbidden",
    });

    const result = await submitKamarForm({
      mode: "create",
      kosId: "kos-1",
      fields: validFields,
      fotoItems: [],
    });

    expect(result).toEqual({
      ok: false,
      error: "Hanya pemilik yang dapat melakukan aksi ini.",
    });
  });

  it("returns error when createKamarMutation fails", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });
    const kosSelect = vi.fn().mockReturnValue({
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
          .mockResolvedValue({ data: null, error: { message: "DB error" } }),
      }),
    });
    createClient.mockResolvedValue({
      from: (t: string) => (t === "kos" ? { select: kosSelect } : { insert }),
    });

    const result = await submitKamarForm({
      mode: "create",
      kosId: "kos-1",
      fields: validFields,
      fotoItems: [],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("DB error");
    }
  });

  it("returns 'forbidden' when kos doesn't belong to user", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });
    const kosSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi
          .fn()
          .mockResolvedValue({ data: { owner_id: "user-other" }, error: null }),
      }),
    });
    createClient.mockResolvedValue({ from: () => ({ select: kosSelect }) });

    const result = await submitKamarForm({
      mode: "create",
      kosId: "kos-1",
      fields: validFields,
      fotoItems: [],
    });

    expect(result).toEqual({
      ok: false,
      error: "Tidak punya akses ke kos ini.",
    });
  });
});
