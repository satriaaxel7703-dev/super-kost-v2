// Unit test: lib/queries/auth.ts
// Tests behavior of getSession, getRole via mocked Supabase server client.

import { describe, it, expect, vi, beforeEach } from "vitest";

import { decideRequirePemilik } from "@/lib/queries/auth";

// Hoisted mocks — must be at top before imports
const mockGetUser = vi.fn();
const mockMaybeSingle = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: mockMaybeSingle,
        }),
      }),
    }),
  })),
}));

// Import after mock so the module picks up the mocked createClient
const { getSession, getRole } = await import("@/lib/queries/auth");

describe("lib/queries/auth.getSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when no user is logged in", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

    const result = await getSession();

    expect(result).toBeNull();
  });

  it("returns SessionUser when user is logged in", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1", email: "test@example.com" } },
      error: null,
    });

    const result = await getSession();

    expect(result).toEqual({ id: "user-1", email: "test@example.com" });
  });

  it("returns email as null when user has no email", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-2", email: null } },
      error: null,
    });

    const result = await getSession();

    expect(result).toEqual({ id: "user-2", email: null });
  });
});

describe("lib/queries/auth.getRole", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns role 'pencari' when profile.role is 'pencari'", async () => {
    mockMaybeSingle.mockResolvedValue({
      data: { role: "pencari" },
      error: null,
    });

    const result = await getRole("user-1");

    expect(result).toBe("pencari");
  });

  it("returns role 'pemilik' when profile.role is 'pemilik'", async () => {
    mockMaybeSingle.mockResolvedValue({
      data: { role: "pemilik" },
      error: null,
    });

    const result = await getRole("user-2");

    expect(result).toBe("pemilik");
  });

  it("returns null when profile does not exist (no row)", async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    const result = await getRole("user-3");

    expect(result).toBeNull();
  });

  it("returns null when query errors", async () => {
    mockMaybeSingle.mockResolvedValue({
      data: null,
      error: { message: "DB error" },
    });

    const result = await getRole("user-4");

    expect(result).toBeNull();
  });
});

describe("lib/queries/auth.decideRequirePemilik (pure, Issue #5 role guard)", () => {
  it("returns unauthenticated when user is null", () => {
    expect(decideRequirePemilik(null, null)).toEqual({
      ok: false,
      code: "unauthenticated",
    });
  });

  it("returns forbidden when profile is null", () => {
    expect(decideRequirePemilik({ id: "user-1" }, null)).toEqual({
      ok: false,
      code: "forbidden",
    });
  });

  it("returns forbidden when role is 'pencari'", () => {
    expect(decideRequirePemilik({ id: "user-1" }, { role: "pencari" })).toEqual({
      ok: false,
      code: "forbidden",
    });
  });

  it("returns ok with userId when role is 'pemilik'", () => {
    expect(decideRequirePemilik({ id: "user-42" }, { role: "pemilik" })).toEqual({
      ok: true,
      userId: "user-42",
    });
  });
});
