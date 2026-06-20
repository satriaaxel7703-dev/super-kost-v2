// Unit test: lib/content/landing.ts
// Memverifikasi shape & kelengkapan data statis untuk section Keunggulan & FAQ.
// Guard: semua path image keunggulan harus exist di public/images/.

import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";

import { FAQ_ITEMS, KEUNGGULAN_ITEMS } from "@/lib/content/landing";

const PUBLIC_IMAGES_DIR = path.resolve(process.cwd(), "public/images");

describe("lib/content/landing.KEUNGGULAN_ITEMS", () => {
  it("memiliki tepat 5 item (sesuai spec PRD §8.5)", () => {
    expect(KEUNGGULAN_ITEMS).toHaveLength(5);
  });

  it("setiap item punya field image, title, description non-empty", () => {
    for (const item of KEUNGGULAN_ITEMS) {
      expect(item.image, "image path kosong").toBeTruthy();
      expect(item.title.trim().length, "title kosong").toBeGreaterThan(0);
      expect(item.description.trim().length, "description kosong").toBeGreaterThan(0);
    }
  });

  it("semua image path merujuk ke file yang exist di public/images/", () => {
    for (const item of KEUNGGULAN_ITEMS) {
      const filename = path.basename(item.image);
      const full = path.join(PUBLIC_IMAGES_DIR, filename);
      expect(existsSync(full), `gambar tidak ditemukan: ${item.image}`).toBe(true);
    }
  });

  it("image path konsisten menggunakan keunggulan-{1..5}.png", () => {
    const slugs = KEUNGGULAN_ITEMS.map((i) => path.basename(i.image)).sort();
    expect(slugs).toEqual([
      "keunggulan-1.png",
      "keunggulan-2.png",
      "keunggulan-3.png",
      "keunggulan-4.png",
      "keunggulan-5.png",
    ]);
  });
});

describe("lib/content/landing.FAQ_ITEMS", () => {
  it("memiliki antara 5 dan 6 item (sesuai spec PRD §8.7)", () => {
    expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(5);
    expect(FAQ_ITEMS.length).toBeLessThanOrEqual(6);
  });

  it("setiap item punya field question & answer non-empty", () => {
    for (const item of FAQ_ITEMS) {
      expect(item.question.trim().length, "question kosong").toBeGreaterThan(0);
      expect(item.answer.trim().length, "answer kosong").toBeGreaterThan(0);
    }
  });

  it("tidak ada pertanyaan duplikat", () => {
    const seen = new Set<string>();
    for (const item of FAQ_ITEMS) {
      expect(seen.has(item.question), `duplikat: ${item.question}`).toBe(false);
      seen.add(item.question);
    }
  });
});
