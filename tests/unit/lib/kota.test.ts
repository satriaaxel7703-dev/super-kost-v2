import { describe, it, expect } from "vitest"
import { parseAddressFromNominatim } from "@/lib/kota"

describe("lib/kota.parseAddressFromNominatim", () => {
  it("extracts street + matched kota from displayName", () => {
    expect(parseAddressFromNominatim("Jl Sudirman, Bandung")).toEqual({
      alamat: "Jl Sudirman",
      kota: "Bandung",
    })
  })

  it("strips trailing province + country parts", () => {
    expect(
      parseAddressFromNominatim(
        "Jl Sudirman No 5, Bandung, West Java, Java, 40115, Indonesia"
      )
    ).toEqual({
      alamat: "Jl Sudirman No 5",
      kota: "Bandung",
    })
  })

  it("returns full string as alamat when no known kota found", () => {
    expect(
      parseAddressFromNominatim("Jl Sudirman, Unknown City, Indonesia")
    ).toEqual({
      alamat: "Jl Sudirman, Unknown City, Indonesia",
      kota: null,
    })
  })

  it("returns displayName as alamat when input is only the kota", () => {
    expect(parseAddressFromNominatim("Bandung")).toEqual({
      alamat: "Bandung",
      kota: "Bandung",
    })
  })

  it("returns empty result for empty input", () => {
    expect(parseAddressFromNominatim("")).toEqual({
      alamat: "",
      kota: null,
    })
    expect(parseAddressFromNominatim("   ")).toEqual({
      alamat: "",
      kota: null,
    })
  })

  it("picks longest matching kota when multiple candidates", () => {
    expect(
      parseAddressFromNominatim(
        "Jl Sudirman, Jakarta Selatan, DKI Jakarta, Indonesia"
      )
    ).toEqual({
      alamat: "Jl Sudirman",
      kota: "Jakarta Selatan",
    })
  })
})
