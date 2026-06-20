// Unit test: lib/validations/kamar
// Tests behavior of the Zod schema for kamar (issue 03).

import { describe, it, expect } from "vitest";
import { kamarSchema } from "@/lib/validations/kamar";

const baseValid = {
  nama_kamar: "Kamar A",
  harga: "1500000",
  ukuran_panjang: "3.0",
  ukuran_lebar: "3.0",
  include_listrik: false,
  fasilitas_kamar: [] as string[],
  fasilitas_km: [] as string[],
  deskripsi: "Kamar nyaman di lantai 1.",
  status: "tersedia" as const,
  foto_kamar: [] as string[],
};

describe("lib/validations/kamar (issue 03)", () => {
  it("accepts valid input", () => {
    const result = kamarSchema.safeParse(baseValid);
    expect(result.success).toBe(true);
  });

  it("rejects nama_kamar shorter than 3 characters", () => {
    const result = kamarSchema.safeParse({ ...baseValid, nama_kamar: "ab" });
    expect(result.success).toBe(false);
  });

  it("rejects harga <= 0", () => {
    const result = kamarSchema.safeParse({ ...baseValid, harga: "0" });
    expect(result.success).toBe(false);

    const result2 = kamarSchema.safeParse({ ...baseValid, harga: "-100" });
    expect(result2.success).toBe(false);
  });

  it("rejects ukuran_panjang <= 0", () => {
    const result = kamarSchema.safeParse({ ...baseValid, ukuran_panjang: "0" });
    expect(result.success).toBe(false);
  });

  it("rejects ukuran_lebar <= 0", () => {
    const result = kamarSchema.safeParse({ ...baseValid, ukuran_lebar: "-1.5" });
    expect(result.success).toBe(false);
  });

  it("rejects status not in enum", () => {
    const result = kamarSchema.safeParse({ ...baseValid, status: "unknown" });
    expect(result.success).toBe(false);
  });

  it("rejects foto_kamar with more than 10 items", () => {
    const result = kamarSchema.safeParse({
      ...baseValid,
      foto_kamar: Array.from({ length: 11 }, (_, i) => `url-${i}`),
    });
    expect(result.success).toBe(false);
  });

  it("defaults status to 'tersedia' when not provided", () => {
    const { status: _omit, ...rest } = baseValid;
    void _omit;
    const result = kamarSchema.safeParse(rest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe("tersedia");
    }
  });

  it("defaults include_listrik to false when not provided", () => {
    const { include_listrik: _omit, ...rest } = baseValid;
    void _omit;
    const result = kamarSchema.safeParse(rest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.include_listrik).toBe(false);
    }
  });

  it("coerces string harga to number", () => {
    const result = kamarSchema.safeParse({ ...baseValid, harga: "2500000" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.harga).toBe(2500000);
    }
  });
});
