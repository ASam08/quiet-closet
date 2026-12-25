import { readFileSync } from "fs"
import { join } from "path"
import manifest from "@/app/manifest"

const pngSize = (file: string) => {
  const header = readFileSync(join(process.cwd(), "public", file))
  return `${header.readUInt32BE(16)}x${header.readUInt32BE(20)}`
}

describe("web app manifest", () => {
  const result = manifest()

  it("names the app Quiet Closet", () => {
    expect(result.name).toBe("Quiet Closet")
    expect(result.short_name).toBe("Quiet Closet")
    expect(result.description).toBeTruthy()
  })

  it("opens inside the signed-in area, which sends visitors to login if needed", () => {
    expect(result.start_url).toBe("/home")
    expect(result.scope).toBe("/")
  })

  it("launches as a standalone app", () => {
    expect(result.display).toBe("standalone")
  })

  it("uses the brand colours as hex values", () => {
    expect(result.background_color).toBe("#fcfcf9")
    expect(result.theme_color).toBe("#005f5f")
  })

  it("lists 192px and 512px PNG icons that exist at the stated size", () => {
    expect(result.icons).toHaveLength(2)
    for (const icon of result.icons ?? []) {
      expect(icon.type).toBe("image/png")
      expect(icon.src.startsWith("/")).toBe(true)
      expect(pngSize(icon.src)).toBe(icon.sizes)
    }
    expect(result.icons?.map((i) => i.sizes)).toEqual(["192x192", "512x512"])
  })
})