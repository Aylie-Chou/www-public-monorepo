import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'dev-www-cms.twreporter.org' },
      { protocol: 'https', hostname: 'www-cms.twreporter.org' },
      { protocol: 'https', hostname: 'www.twreporter.org' },
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
    // Preserve the previous TTL when editors replace images at the same URL.
    minimumCacheTTL: 60,
  },
  serverExternalPackages: ['pino', 'pino-pretty'],
  transpilePackages: ['@twreporter/react-typescript-components'],
}

export default nextConfig
