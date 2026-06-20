import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

import { formatDaysAgo } from "@/lib/format"

describe("lib/format.formatDaysAgo", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-06-20T12:00:00Z"))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns "Hari ini" for today', () => {
    expect(formatDaysAgo("2026-06-20T08:00:00Z")).toBe("Hari ini")
  })

  it('returns "1 hari lalu" for yesterday', () => {
    expect(formatDaysAgo("2026-06-19T08:00:00Z")).toBe("1 hari lalu")
  })

  it('returns "5 hari lalu" for 5 days ago', () => {
    expect(formatDaysAgo("2026-06-15T08:00:00Z")).toBe("5 hari lalu")
  })

  it('returns "30 hari lalu" for 30 days ago', () => {
    expect(formatDaysAgo("2026-05-21T08:00:00Z")).toBe("30 hari lalu")
  })

  it("handles same day but hours apart", () => {
    expect(formatDaysAgo("2026-06-20T06:00:00Z")).toBe("Hari ini")
  })
})
