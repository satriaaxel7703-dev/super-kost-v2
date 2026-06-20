// Unit test: lib/commands/profile (Issue #6 — Q5 cleanup, drop 5 fields)
// Verifies the upsert only sends 4 wajib + foto fields to the DB.

import { describe, it, expect, vi, beforeEach } from "vitest";

const { createClient } = vi.hoisted(() => ({
  createClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createClient }));

const { upsertProfileMutation, backfillProfileRoleMutation } = await import(
  "@/lib/commands/profile"
);

describe("lib/commands/profile.upsertProfileMutation (Q5: drop 5 fields)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("upserts with exactly 4 wajib + foto fields (no Q5-dropped fields)", async () => {
    const upsertMock = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({
      from: vi.fn(() => ({ upsert: upsertMock })),
    });

    await upsertProfileMutation({
      userId: "user-1",
      fields: {
        nama_lengkap: "Budi Santoso",
        no_whatsapp: "081234567890",
        jenis_kelamin: "L",
        foto_url: null,
      },
    });

    expect(upsertMock).toHaveBeenCalledTimes(1);
    const callArgs = upsertMock.mock.calls[0][0] as Record<string, unknown>;
    expect(Object.keys(callArgs).sort()).toEqual(
      ["foto_url", "id", "jenis_kelamin", "nama_lengkap", "no_whatsapp"].sort()
    );
    expect(callArgs).toMatchObject({
      id: "user-1",
      nama_lengkap: "Budi Santoso",
      no_whatsapp: "081234567890",
      jenis_kelamin: "L",
      foto_url: null,
    });
    expect(upsertMock.mock.calls[0][1]).toEqual({ onConflict: "id" });
  });

  it("returns ok on success", async () => {
    createClient.mockResolvedValue({
      from: vi.fn(() => ({
        upsert: vi.fn().mockResolvedValue({ error: null }),
      })),
    });

    const result = await upsertProfileMutation({
      userId: "user-1",
      fields: {
        nama_lengkap: "Budi",
        no_whatsapp: "081234567890",
        jenis_kelamin: "L",
        foto_url: null,
      },
    });

    expect(result).toEqual({ ok: true });
  });

  it("returns db_error on Supabase error", async () => {
    createClient.mockResolvedValue({
      from: vi.fn(() => ({
        upsert: vi.fn().mockResolvedValue({
          error: { message: "DB constraint violation" },
        }),
      })),
    });

    const result = await upsertProfileMutation({
      userId: "user-1",
      fields: {
        nama_lengkap: "Budi",
        no_whatsapp: "081234567890",
        jenis_kelamin: "L",
        foto_url: null,
      },
    });

    expect(result).toEqual({
      ok: false,
      error: "DB constraint violation",
      code: "db_error",
    });
  });
});

describe("lib/commands/profile.backfillProfileRoleMutation (migration 00108)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates role to 'pencari' with defensive .is('role', null) filter", async () => {
    const updateMock = vi.fn().mockReturnThis();
    const eqMock = vi.fn().mockReturnThis();
    const isMock = vi.fn().mockResolvedValue({ error: null });

    createClient.mockResolvedValue({
      from: vi.fn(() => ({
        update: updateMock,
        eq: eqMock,
        is: isMock,
      })),
    });

    const result = await backfillProfileRoleMutation("user-1");

    expect(updateMock).toHaveBeenCalledWith({ role: "pencari" });
    expect(eqMock).toHaveBeenCalledWith("id", "user-1");
    expect(isMock).toHaveBeenCalledWith("role", null);
    expect(result).toEqual({ ok: true });
  });

  it("returns db_error on Supabase error", async () => {
    createClient.mockResolvedValue({
      from: vi.fn(() => ({
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        is: vi
          .fn()
          .mockResolvedValue({ error: { message: "RLS violation" } }),
      })),
    });

    const result = await backfillProfileRoleMutation("user-1");

    expect(result).toEqual({
      ok: false,
      error: "RLS violation",
      code: "db_error",
    });
  });
});
