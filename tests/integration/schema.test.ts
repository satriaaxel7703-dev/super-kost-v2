// Integration test: schema for starter scope (profile + kos tables only).
// Verifies migrations apply successfully and key constraints hold.

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { freshDb, type TestDb } from "../helpers/db";

describe("Schema: 3 tables exist (kamar, kos, profile)", () => {
  let test: TestDb;

  beforeEach(async () => {
    test = await freshDb();
  });

  afterEach(async () => {
    if (test) await test.close();
  });

  it("creates profile and kos tables in public schema", async () => {
    const result = await test.db.query(
      `select table_name from information_schema.tables
       where table_schema = 'public'
       order by table_name`
    );
    const tables = (result.rows as { table_name: string }[]).map(
      (r) => r.table_name
    );
    expect(tables).toEqual(["kamar", "kos", "profile"]);
  });

  it("kos enforces 1 Kos per Pemilik (UNIQUE owner_id)", async () => {
    const userId = crypto.randomUUID();
    await test.db.query(
      `insert into auth.users (id, email) values ($1, $2)`,
      [userId, `test-${userId}@example.com`]
    );

    await test.db.query(
      `insert into public.kos
         (owner_id, nama_kos, tipe, alamat, kota, nama_pemilik,
          wa_pemilik, rekening_bank, nomor_rekening, atas_nama)
       values ($1, 'Kos A', 'campur', 'Jl A', 'Bandung',
               'Budi', '081234567890', 'BCA', '123456', 'Budi')`,
      [userId]
    );

    await expect(
      test.db.query(
        `insert into public.kos
           (owner_id, nama_kos, tipe, alamat, kota, nama_pemilik,
            wa_pemilik, rekening_bank, nomor_rekening, atas_nama)
         values ($1, 'Kos B', 'campur', 'Jl B', 'Jakarta',
                 'Budi', '081234567890', 'BCA', '654321', 'Budi')`,
        [userId]
      )
    ).rejects.toThrow();
  });

  it("profile table has 4 wajib fields only (no dropped fields)", async () => {
    const result = await test.db.query(
      `select column_name from information_schema.columns
       where table_schema = 'public' and table_name = 'profile'`
    );
    const columns = (result.rows as { column_name: string }[]).map(
      (r) => r.column_name
    );

    for (const dropped of [
      "tgl_lahir",
      "pekerjaan",
      "kota_asal",
      "status",
      "pendidikan_terakhir",
    ]) {
      expect(columns).not.toContain(dropped);
    }
    // 4 wajib must exist
    for (const kept of ["id", "role", "nama_lengkap", "no_whatsapp", "jenis_kelamin"]) {
      expect(columns).toContain(kept);
    }
  });

  it("kos table does NOT have foto_kos column (Q7: drop)", async () => {
    const result = await test.db.query(
      `select column_name from information_schema.columns
       where table_schema = 'public' and table_name = 'kos'
         and column_name = 'foto_kos'`
    );
    expect(result.rows.length).toBe(0);
  });

  it("handle_new_user trigger copies role from raw_user_meta_data to profile", async () => {
    const userId = crypto.randomUUID();
    await test.db.query(
      `insert into auth.users (id, email, raw_user_meta_data)
       values ($1, $2, $3::jsonb)`,
      [userId, `t-${userId}@e.com`, JSON.stringify({ role: "pemilik" })]
    );

    const result = await test.db.query(
      `select role from public.profile where id = $1`,
      [userId]
    );
    expect(result.rows.length).toBe(1);
    expect((result.rows as { role: string }[])[0].role).toBe("pemilik");
  });

  it("handle_new_user with no role in metadata defaults profile.role to 'pencari'", async () => {
    const userId = crypto.randomUUID();
    await test.db.query(
      `insert into auth.users (id, email) values ($1, $2)`,
      [userId, `t-${userId}@e.com`]
    );

    const result = await test.db.query(
      `select role from public.profile where id = $1`,
      [userId]
    );
    expect(result.rows.length).toBe(1);
    expect((result.rows as { role: string }[])[0].role).toBe("pencari");
  });
});
