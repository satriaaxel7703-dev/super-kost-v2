import type { NextConfig } from "next"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const hostname = supabaseUrl ? new URL(supabaseUrl).hostname : undefined

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "tile.openstreetmap.org" },
      { protocol: "https", hostname: "a.tile.openstreetmap.org" },
      { protocol: "https", hostname: "b.tile.openstreetmap.org" },
      { protocol: "https", hostname: "c.tile.openstreetmap.org" },
      ...(hostname
        ? [
            {
              protocol: "https" as const,
              hostname,
              pathname: "/storage/v1/object/**",
            },
          ]
        : []),
    ],
  },
}

export default nextConfig
