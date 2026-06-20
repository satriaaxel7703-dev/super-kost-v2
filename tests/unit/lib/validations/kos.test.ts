// Unit test: lib/validations/kos (Q7 grill + #15: nama_pemilik/wa_pemilik)
// Tests behavior of the Zod schema — no foto_kos field (Q7 dropped).

import { describe, it, expect } from "vitest";
import { kosSchema } from "@/lib/validations/kos";

describe("lib/validations/kos (Q7 grill + #15)", () => {
  it("accepts valid input (no foto_kos, Q7 dropped)", () => {
    const result = kosSchema.safeParse({
      nama_kos: "Kos Mawar",
      tipe: "campur",
      alamat: "Jl Sudirman 1",
      kota: "Bandung",
      nama_pemilik: "Budi Santoso",
      wa_pemilik: "081234567890",
      latitude: "-6.914744",
      longitude: "107.609810",
      rekening_bank: "BCA",
      nomor_rekening: "12345678",
      atas_nama: "Budi Santoso",
    });
    expect(result.success).toBe(true);
  });

  it("rejects nama_kos shorter than 3 characters", () => {
    const result = kosSchema.safeParse({
      nama_kos: "ab",
      tipe: "campur",
      alamat: "Jl Sudirman 1",
      kota: "Bandung",
      nama_pemilik: "Budi Santoso",
      wa_pemilik: "081234567890",
      rekening_bank: "BCA",
      nomor_rekening: "12345678",
      atas_nama: "Budi",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid tipe (not putra/putri/campur)", () => {
    const result = kosSchema.safeParse({
      nama_kos: "Kos Mawar",
      tipe: "campuran",
      alamat: "Jl Sudirman 1",
      kota: "Bandung",
      nama_pemilik: "Budi Santoso",
      wa_pemilik: "081234567890",
      rekening_bank: "BCA",
      nomor_rekening: "12345678",
      atas_nama: "Budi",
    });
    expect(result.success).toBe(false);
  });

  it("rejects nomor_rekening with non-numeric characters", () => {
    const result = kosSchema.safeParse({
      nama_kos: "Kos Mawar",
      tipe: "campur",
      alamat: "Jl Sudirman 1",
      kota: "Bandung",
      nama_pemilik: "Budi Santoso",
      wa_pemilik: "081234567890",
      rekening_bank: "BCA",
      nomor_rekening: "abc12345",
      atas_nama: "Budi",
    });
    expect(result.success).toBe(false);
  });

  it("rejects nama_pemilik shorter than 3 characters", () => {
    const result = kosSchema.safeParse({
      nama_kos: "Kos Mawar",
      tipe: "campur",
      alamat: "Jl Sudirman 1",
      kota: "Bandung",
      nama_pemilik: "Bu",
      wa_pemilik: "081234567890",
      rekening_bank: "BCA",
      nomor_rekening: "12345678",
      atas_nama: "Budi",
    });
    expect(result.success).toBe(false);
  });

  it("rejects wa_pemilik with non-numeric characters", () => {
    const result = kosSchema.safeParse({
      nama_kos: "Kos Mawar",
      tipe: "campur",
      alamat: "Jl Sudirman 1",
      kota: "Bandung",
      nama_pemilik: "Budi Santoso",
      wa_pemilik: "08123abc7890",
      rekening_bank: "BCA",
      nomor_rekening: "12345678",
      atas_nama: "Budi",
    });
    expect(result.success).toBe(false);
  });

  it("rejects wa_pemilik with length out of 10-15 digits", () => {
    const result = kosSchema.safeParse({
      nama_kos: "Kos Mawar",
      tipe: "campur",
      alamat: "Jl Sudirman 1",
      kota: "Bandung",
      nama_pemilik: "Budi Santoso",
      wa_pemilik: "12345",
      rekening_bank: "BCA",
      nomor_rekening: "12345678",
      atas_nama: "Budi",
    });
    expect(result.success).toBe(false);
  });

  it("does NOT include foto_kos field (Q7: drop)", () => {
    const shape = (
      kosSchema as unknown as { shape: Record<string, unknown> }
    ).shape;
    expect(Object.keys(shape)).not.toContain("foto_kos");
  });
});
