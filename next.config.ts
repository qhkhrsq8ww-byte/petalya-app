import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    '/api/petalya-assets/*': ['./recovery/figma-make-export-2026-12-07/public/assets/**/*'],
  },
}

export default nextConfig
