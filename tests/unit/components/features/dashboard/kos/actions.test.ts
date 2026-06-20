// Unit test: components/features/dashboard/kos/actions.ts (Server Action).
// Tests behavior of submitKosForm (mode create / edit, auth, db errors).

import { describe, it, expect, vi, beforeEach } from "vitest";

const { requirePemilik } = vi.hoisted(() => ({
  requirePemilik: vi.fn(),
}));
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockSelect = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/lib/supabase/server", () => ({ requirePemilik }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.mock("@/lib/supabase/server", () => ({
  requirePemilik,
  createClient: vi.fn(async () => ({
    from: mockFrom,
  })),
}));

const { submitKosForm } = await import(
  "@/components/features/dashboard/kos/actions"
);

const validFields = {
  nama_kos: "Kos Mawar",
  tipe: "campur" as const,
  alamat: "Jl Sudirman 1",
  kota: "Bandung",
  nama_pemilik: "Budi Santoso",
  wa_pemilik: "081234567890",
  latitude: "-6.914744",
  longitude: "107.609810",
  rekening_bank: "BCA",
  nomor_rekening: "12345678",
  atas_nama: "Budi Santoso",
  fasilitas_umum: [] as string[],
  peraturan_lainnya: [] as string[],
};

beforeEach(() => {
  vi.clearAllMocks();
  mockFrom.mockReturnValue({
    insert: mockInsert,
    update: mockUpdate,
    select: mockSelect,
  });
});

describe("components/features/dashboard/kos/actions.submitKosForm", () => {
  it("mode create: returns ok when requirePemilik + createKosMutation succeed", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });
    mockInsert.mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({
          data: { id: "kos-1" },
          error: null,
        }),
      }),
    });

    const result = await submitKosForm({
      mode: "create",
      fields: validFields,
      fasilitas: [],
      peraturan: [],
    });

    expect(result).toEqual({ ok: true, kosId: "kos-1" });
    expect(requirePemilik).toHaveBeenCalledTimes(1);
  });

  it("mode create: returns error when requirePemilik returns unauthenticated", async () => {
    requirePemilik.mockResolvedValue({
      ok: false,
      error: "Belum terautentikasi.",
      code: "unauthenticated",
    });

    const result = await submitKosForm({
      mode: "create",
      fields: validFields,
      fasilitas: [],
      peraturan: [],
    });

    expect(result).toEqual({
      ok: false,
      error: "Belum terautentikasi.",
    });
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("mode create: returns error when requirePemilik returns forbidden", async () => {
    requirePemilik.mockResolvedValue({
      ok: false,
      error: "Hanya pemilik yang dapat melakukan aksi ini.",
      code: "forbidden",
    });

    const result = await submitKosForm({
      mode: "create",
      fields: validFields,
      fasilitas: [],
      peraturan: [],
    });

    expect(result).toEqual({
      ok: false,
      error: "Hanya pemilik yang dapat melakukan aksi ini.",
    });
  });

  it("mode create: returns error when createKosMutation fails with db_error", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });
    mockInsert.mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({
          data: null,
          error: { message: "DB constraint violation" },
        }),
      }),
    });

    const result = await submitKosForm({
      mode: "create",
      fields: validFields,
      fasilitas: [],
      peraturan: [],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("DB constraint violation");
    }
  });

  it("mode create: returns 'already exists' error when UNIQUE constraint hit", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });
    mockInsert.mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({
          data: null,
          error: { code: "23505", message: "duplicate key" },
        }),
      }),
    });

    const result = await submitKosForm({
      mode: "create",
      fields: validFields,
      fasilitas: [],
      peraturan: [],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/sudah mendaftarkan Kos/i);
    }
  });

  it("mode edit: returns error when kosId is missing", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });

    const result = await submitKosForm({
      mode: "edit",
      fields: validFields,
      fasilitas: [],
      peraturan: [],
    });

    expect(result).toEqual({
      ok: false,
      error: "ID kos tidak ditemukan.",
    });
  });

  it("mode edit: returns ok when ownership check + update succeed", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });
    // Ownership check
    mockFrom.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({
            data: { owner_id: "user-1" },
            error: null,
          }),
        }),
      }),
    });
    // Update
    mockFrom.mockReturnValueOnce({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      }),
    });

    const result = await submitKosForm({
      mode: "edit",
      kosId: "kos-1",
      fields: validFields,
      fasilitas: [],
      peraturan: [],
    });

    expect(result).toEqual({ ok: true, kosId: "kos-1" });
  });

  it("mode edit: returns 'forbidden' when kos belongs to different owner", async () => {
    requirePemilik.mockResolvedValue({ ok: true, userId: "user-1" });
    mockFrom.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({
            data: { owner_id: "user-other" },
            error: null,
          }),
        }),
      }),
    });

    const result = await submitKosForm({
      mode: "edit",
      kosId: "kos-1",
      fields: validFields,
      fasilitas: [],
      peraturan: [],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("Tidak punya akses ke kos ini.");
    }
  });
});
