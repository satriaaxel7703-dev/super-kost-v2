// Unit test: lib/storage/upload.ts
// Tests behavior of uploadFotoBatch and deleteFoto with mocked Supabase storage.

import { describe, it, expect, vi, beforeEach } from "vitest";

const { createClient } = vi.hoisted(() => ({
  createClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createClient }));

const { uploadFotoBatch, deleteFoto } = await import("@/lib/storage/upload");

beforeEach(() => {
  vi.clearAllMocks();
});

function createMockFile(name: string, type: string): File {
  return new File(["test"], name, { type });
}

describe("lib/storage/upload.uploadFotoBatch", () => {
  it("returns [] when items is empty", async () => {
    const result = await uploadFotoBatch("user-1", "profile-foto", []);
    expect(result).toEqual([]);
    expect(createClient).not.toHaveBeenCalled();
  });

  it("uploads file to correct path and returns publicUrl", async () => {
    const mockUpload = vi.fn().mockResolvedValue({ error: null });
    const mockGetPublicUrl = vi
      .fn()
      .mockReturnValue({ data: { publicUrl: "https://example.supabase.co/storage/v1/object/public/profile-foto/user-1/abc.jpg" } });

    createClient.mockResolvedValue({
      storage: {
        from: vi.fn().mockReturnValue({
          upload: mockUpload,
          getPublicUrl: mockGetPublicUrl,
        }),
      },
    });

    const file = createMockFile("photo.jpg", "image/jpeg");
    const result = await uploadFotoBatch("user-1", "profile-foto", [
      { id: "item-1", file },
    ]);

    expect(mockUpload).toHaveBeenCalledTimes(1);
    const uploadCall = mockUpload.mock.calls[0];
    expect(uploadCall[0]).toMatch(/^user-1\/[a-f0-9-]+\.jpg$/);
    expect(uploadCall[1]).toBe(file);
    expect(uploadCall[2]).toMatchObject({ cacheControl: "3600", upsert: false });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("item-1");
    expect(result[0].url).toContain("/profile-foto/user-1/");
  });

  it("uses correct path format for each bucket", async () => {
    const mockUpload = vi.fn().mockResolvedValue({ error: null });
    const mockGetPublicUrl = vi
      .fn()
      .mockReturnValue({ data: { publicUrl: "https://example.com/x" } });

    createClient.mockResolvedValue({
      storage: {
        from: vi.fn().mockReturnValue({
          upload: mockUpload,
          getPublicUrl: mockGetPublicUrl,
        }),
      },
    });

    const file = createMockFile("x.png", "image/png");

    // profile-foto: {parentId}/{filename}
    await uploadFotoBatch("user-1", "profile-foto", [{ id: "1", file }]);
    expect(mockUpload.mock.calls[0][0]).toMatch(/^user-1\//);

    // kos-foto: kos/{parentId}/{filename}
    await uploadFotoBatch("kos-1", "kos-foto", [{ id: "1", file }]);
    expect(mockUpload.mock.calls[1][0]).toMatch(/^kos\/kos-1\//);
  });

  it("throws on upload error", async () => {
    createClient.mockResolvedValue({
      storage: {
        from: vi.fn().mockReturnValue({
          upload: vi.fn().mockResolvedValue({ error: { message: "boom" } }),
          getPublicUrl: vi.fn(),
        }),
      },
    });

    const file = createMockFile("x.jpg", "image/jpeg");
    await expect(
      uploadFotoBatch("user-1", "profile-foto", [{ id: "1", file }])
    ).rejects.toThrow(/Upload gagal: boom/);
  });
});

describe("lib/storage/upload.deleteFoto", () => {
  it("no-op when URL does not contain storage marker", async () => {
    const remove = vi.fn();
    createClient.mockResolvedValue({
      storage: {
        from: vi.fn().mockReturnValue({ remove }),
      },
    });

    await deleteFoto("profile-foto", "https://example.com/other-path/photo.jpg");
    expect(remove).not.toHaveBeenCalled();
  });

  it("extracts path from public URL and calls remove", async () => {
    const remove = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({
      storage: {
        from: vi.fn().mockReturnValue({ remove }),
      },
    });

    const url =
      "https://example.supabase.co/storage/v1/object/public/profile-foto/user-1/abc.jpg";
    await deleteFoto("profile-foto", url);

    expect(remove).toHaveBeenCalledWith(["user-1/abc.jpg"]);
  });

  it("throws on remove error", async () => {
    createClient.mockResolvedValue({
      storage: {
        from: vi.fn().mockReturnValue({
          remove: vi.fn().mockResolvedValue({ error: { message: "no permission" } }),
        }),
      },
    });

    const url =
      "https://example.supabase.co/storage/v1/object/public/profile-foto/user-1/abc.jpg";
    await expect(deleteFoto("profile-foto", url)).rejects.toThrow(/Hapus gagal/);
  });
});
