// Test DB helper: in-memory Postgres (pglite) with mocked Supabase auth/storage.
// Used by integration tests to verify schema, RLS, triggers, and functions.

import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

// Mock Supabase-managed objects (auth.users, storage.buckets, storage.objects)
// + auth.uid() function + anon/authenticated/service_role roles.
// Run BEFORE project migrations.
const SUPABASE_MOCK_SQL = `
  -- Roles (Supabase built-in: anon, authenticated, service_role)
  do $$ begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then
      create role anon nologin;
    end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then
      create role authenticated nologin;
    end if;
    if not exists (select 1 from pg_roles where rolname = 'service_role') then
      create role service_role nologin bypassrls;
    end if;
  end $$;

  -- Auth schema (Supabase managed)
  create schema if not exists auth;
  create table if not exists auth.users (
    id uuid primary key default gen_random_uuid(),
    email text unique,
    raw_user_meta_data jsonb
  );
  create or replace function auth.uid() returns uuid
    language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
  -- Compat: uuid-ossp extension (not in pglite, use gen_random_uuid)
  create or replace function uuid_generate_v4() returns uuid
    language sql volatile as $$ select gen_random_uuid() $$;
  -- Compat: pg_trgm functions used by migrations (minimal stubs)
  create or replace function similarity(text, text) returns real
    language sql immutable as $$ select 0::real $$;
  -- pg_trgm operators (%, <->, etc.) — skip, migrations use them in indexes
  -- For testing, we can drop those indexes via the strip step below
  grant usage on schema auth to anon, authenticated, service_role;
  grant select on auth.users to authenticated, service_role;

  -- Storage schema (Supabase managed)
  create schema if not exists storage;
  create table if not exists storage.buckets (
    id text primary key,
    name text not null,
    public boolean not null default false
  );
  create table if not exists storage.objects (
    id uuid primary key default gen_random_uuid(),
    bucket_id text references storage.buckets(id),
    name text not null,
    owner uuid references auth.users(id),
    metadata jsonb
  );
  -- Supabase storage helper functions (simplified for pglite)
  -- foldername: everything before the last '/' (e.g., "kamar/abc/photo.jpg" -> "kamar/abc")
  create or replace function storage.foldername(name text) returns text
    language sql immutable as $$
      select case
        when position('/' in name) = 0 then ''
        else substring(name from 1 for length(name) - length(split_part(name, '/', 999)))
      end
    $$;
  -- filename: last segment after the last '/'
  create or replace function storage.filename(name text) returns text
    language sql immutable as $$
      select split_part(name, '/', 999)
    $$;
  -- extension: last '.' onwards in the filename (without the dot)
  create or replace function storage.extension(name text) returns text
    language sql immutable as $$
      select case
        when position('.' in split_part(name, '/', 999)) = 0 then ''
        else substring(
          split_part(name, '/', 999)
          from position('.' in split_part(name, '/', 999)) + 1
          for 100
        )
      end
    $$;
  grant usage on schema storage to anon, authenticated, service_role;
  grant select on storage.buckets to anon, authenticated;
  grant select on storage.objects to authenticated;
`;

const MIGRATIONS_DIR = path.resolve(process.cwd(), "supabase/migrations");

// Migrations to skip (Supabase-specific or post-grill not needed for #2 tests)
const SKIP_MIGRATIONS = new Set<string>([]);

export interface TestDb {
  db: PGlite;
  close: () => Promise<void>;
}

export async function freshDb(): Promise<TestDb> {
  const db = new PGlite();

  // 1. Mock Supabase-managed schemas
  await db.exec(SUPABASE_MOCK_SQL);

  // 2. Apply project migrations (in filename order)
  const files = (await readdir(MIGRATIONS_DIR))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    if (SKIP_MIGRATIONS.has(file)) continue;
    let sql = await readFile(path.join(MIGRATIONS_DIR, file), "utf-8");
    // pglite doesn't support extensions; strip CREATE EXTENSION statements
    sql = sql.replace(/create extension if not exists[^;]*;/gi, "");
    // pg_trgm GIN indexes won't work in pglite; strip them
    sql = sql.replace(/create index[^;]*using gin[^;]*;/gi, "");
    // Storage tables/policies use text subscripting (pglite-incompatible);
    // split on top-level `;` (respecting `$$ ... $$` plpgsql quoting) and
    // drop any statement that references `storage.*`.
    const statements = splitTopLevel(sql);
    const filtered = statements.filter((s) => !/\bstorage\./i.test(s));
    sql = filtered.join("\n\n");
    if (!sql.trim()) {
      console.log(`[skip] ${file} (empty after strip)`);
      continue;
    }
    try {
      await db.exec(sql);
      console.log(`[ok] ${file}`);
    } catch (e) {
      throw new Error(
        `Migration ${file} failed: ${(e as Error).message}\n--- SQL ---\n${sql}`
      );
    }
  }

  return {
    db,
    close: async () => {
      await db.close();
    },
  };
}

// Helper: run SQL as a specific role (for RLS testing).
// Roles are created on demand.
// Note: pglite does NOT honor `SET LOCAL ROLE` outside a transaction block
// (it silently no-ops). Use session-level `SET ROLE` + `RESET ROLE` instead.
export async function asRole(
  test: TestDb,
  role: "anon" | "authenticated" | "service_role",
  fn: (db: PGlite) => Promise<void>
): Promise<void> {
  await test.db.exec(`set role ${role}`);
  try {
    await fn(test.db);
  } finally {
    await test.db.exec(`reset role`);
  }
}

// Split SQL on top-level `;` (respecting `$$ ... $$` plpgsql quoting
// and `-- single-line` comments).
// Returns each statement (with trailing `;`).
function splitTopLevel(sql: string): string[] {
  const out: string[] = [];
  let cur = "";
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    // -- single-line comment: skip to end of line (no statement terminator inside)
    if (ch === "-" && sql[i + 1] === "-") {
      const end = sql.indexOf("\n", i);
      const stop = end === -1 ? sql.length : end;
      cur += sql.slice(i, stop);
      i = stop;
      continue;
    }
    // $$ ... $$ plpgsql quoting
    if (ch === "$") {
      const m = sql.slice(i).match(/^\$([^$]*)\$/);
      if (m) {
        const tag = m[0];
        cur += tag;
        i += tag.length;
        const close = "$" + m[1] + "$";
        const end = sql.indexOf(close, i);
        if (end === -1) {
          cur += sql.slice(i);
          i = sql.length;
        } else {
          cur += sql.slice(i, end + close.length);
          i = end + close.length;
        }
        continue;
      }
    }
    if (ch === ";") {
      cur += ch;
      out.push(cur.trim());
      cur = "";
      i++;
    } else {
      cur += ch;
      i++;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
