// Integration test: kamar table — schema, slug trigger, RLS (issue 03).

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { freshDb, type TestDb } from "../helpers/db";

async function createOwnerWithKos(
  test: TestDb,
  userId: string
): Promise<{ kosId: string }> {
  await test.db.query(
    `insert into auth.users (id, email) values ($1, $2)`,
    [userId, `owner-${userId}@example.com`]
  );
  await test.db.query(
    `insert into public.profile (id, role, nama_lengkap, no_whatsapp, jenis_kelamin)
     values ($1, 'pemilik', 'Budi', '081234567890', 'L')
     on conflict (id) do nothing`,
    [userId]
  );
  const kos = await test.db.query<{ id: string }>(
    `insert into public.kos
       (owner_id, nama_kos, tipe, alamat, kota, nama_pemilik,
        wa_pemilik, rekening_bank, nomor_rekening, atas_nama)
     values ($1, 'Kos A', 'campur', 'Jl A', 'Bandung',
             'Budi', '081234567890', 'BCA', '123456', 'Budi')
     returning id`,
    [userId]
  );
  return { kosId: kos.rows[0]!.id };
}

async function createKamar(
  test: TestDb,
  kosId: string,
  overrides: Partial<{
    nama_kamar: string;
    harga: number;
    status: "tersedia" | "tidak_tersedia";
  }> = {}
): Promise<{ id: string; slug: string }> {
  const result = await test.db.query<{ id: string; slug: string }>(
    `insert into public.kamar
       (kos_id, nama_kamar, harga, ukuran_panjang, ukuran_lebar,
        include_listrik, fasilitas_kamar, fasilitas_km, foto_kamar,
        deskripsi, status)
     values ($1, $2, 1500000, 3.0, 3.0, false, '{}', '{}', '{}',
             'Kamar nyaman', 'tersedia')
     returning id, slug`,
    [kosId, overrides.nama_kamar ?? "Kamar A"]
  );
  return { id: result.rows[0]!.id, slug: result.rows[0]!.slug };
}

describe("Schema: kamar (issue 03)", () => {
  let test: TestDb;

  beforeEach(async () => {
    test = await freshDb();
  });

  afterEach(async () => {
    if (test) await test.close();
  });

  it("creates public.kamar table with expected columns", async () => {
    const result = await test.db.query<{ column_name: string }>(
      `select column_name from information_schema.columns
       where table_schema = 'public' and table_name = 'kamar'`
    );
    const cols = result.rows.map((r) => r.column_name);
    for (const required of [
      "id",
      "kos_id",
      "nama_kamar",
      "harga",
      "ukuran_panjang",
      "ukuran_lebar",
      "include_listrik",
      "fasilitas_kamar",
      "fasilitas_km",
      "foto_kamar",
      "slug",
      "deskripsi",
      "status",
      "created_at",
      "updated_at",
    ]) {
      expect(cols).toContain(required);
    }
  });

  it("trigger auto-generates slug on insert (slugify + suffix)", async () => {
    const userId = crypto.randomUUID();
    const { kosId } = await createOwnerWithKos(test, userId);
    const { slug } = await createKamar(test, kosId, {
      nama_kamar: "Kamar Deluxe A!",
    });
    expect(slug).toMatch(/^kamar-deluxe-a-[a-z0-9]{6}$/);
  });

  it("slug trigger handles collision (two rooms with same name get unique slugs)", async () => {
    const userId = crypto.randomUUID();
    const { kosId } = await createOwnerWithKos(test, userId);
    const a = await createKamar(test, kosId, { nama_kamar: "Kamar Sama" });
    const b = await createKamar(test, kosId, { nama_kamar: "Kamar Sama" });
    expect(a.slug).not.toBe(b.slug);
    expect(a.slug).toMatch(/^kamar-sama-[a-z0-9]{6}$/);
    expect(b.slug).toMatch(/^kamar-sama-[a-z0-9]{6}$/);
  });

  it("RLS: kebijakan public SELECT hanya untuk status='tersedia'", async () => {
    // pglite tidak reliable untuk RLS execution via SET ROLE (state GUC
    // terisolasi antar db.query). Verifikasi via DEFINISI policy saja;
    // eksekusi di-verify manual di Supabase dashboard.
    const policies = await test.db.query<{
      polname: string;
      polcmd: string;
      qual_text: string | null;
    }>(
      `select polname, polcmd,
              pg_get_expr(polqual, polrelid) as qual_text
       from pg_policy
       where polrelid = 'public.kamar'::regclass
       order by polname`
    );
    const byName = new Map(policies.rows.map((p) => [p.polname, p]));

    // 1) public SELECT: filter status='tersedia'
    const pub = byName.get("kamar_select_public_tersedia");
    expect(pub).toBeDefined();
    expect(pub!.polcmd).toBe("r");
    expect(pub!.qual_text ?? "").toMatch(/status\s*=\s*'tersedia'/);

    // 2) owner SELECT: via kos.owner_id = auth.uid()
    const own = byName.get("kamar_select_owner");
    expect(own).toBeDefined();
    expect(own!.polcmd).toBe("r");
    expect(own!.qual_text ?? "").toMatch(/kos\.owner_id\s*=\s*auth\.uid\(\)/);

    // 3) owner INSERT/UPDATE/DELETE: ada policy
    expect(byName.get("kamar_insert_owner")?.polcmd).toBe("a");
    expect(byName.get("kamar_update_owner")?.polcmd).toBe("w");
    expect(byName.get("kamar_delete_owner")?.polcmd).toBe("d");

    // 4) RLS enabled
    const rls = await test.db.query<{ relrowsecurity: boolean }>(
      `select relrowsecurity from pg_class where relname = 'kamar'`
    );
    expect(rls.rows[0]?.relrowsecurity).toBe(true);

    // 5) grants: anon & authenticated bisa SELECT kamar
    const grants = await test.db.query<{
      grantee: string;
      privilege_type: string;
    }>(
      `select grantee::text, privilege_type
       from information_schema.table_privileges
       where table_schema = 'public' and table_name = 'kamar'`
    );
    const roles = new Set(grants.rows.map((g) => g.grantee));
    const hasAnon = grants.rows.some(
      (g) => g.grantee === "anon" && g.privilege_type === "SELECT"
    );
    const hasAuth = grants.rows.some(
      (g) => g.grantee === "authenticated" && g.privilege_type === "SELECT"
    );
    expect(hasAnon).toBe(true);
    expect(hasAuth).toBe(true);
    expect(roles.size).toBeGreaterThan(0);
  });

  it("FK CASCADE: deleting kos removes its kamar rows", async () => {
    const userId = crypto.randomUUID();
    const { kosId } = await createOwnerWithKos(test, userId);
    await createKamar(test, kosId, { nama_kamar: "Cascade 1" });
    await createKamar(test, kosId, { nama_kamar: "Cascade 2" });

    await test.db.query(`delete from public.kos where id = $1`, [kosId]);

    const r = await test.db.query<{ count: string }>(
      `select count(*)::text as count from public.kamar where kos_id = $1`,
      [kosId]
    );
    expect(r.rows[0]!.count).toBe("0");
  });

  it("default status adalah 'tersedia'", async () => {
    const userId = crypto.randomUUID();
    const { kosId } = await createOwnerWithKos(test, userId);
    // Insert tanpa specify status
    const r = await test.db.query<{ status: string }>(
      `insert into public.kamar
         (kos_id, nama_kamar, harga, ukuran_panjang, ukuran_lebar, deskripsi)
       values ($1, 'Default', 1000, 3, 3, 'd')
       returning status`,
      [kosId]
    );
    expect(r.rows[0]!.status).toBe("tersedia");
  });
});
