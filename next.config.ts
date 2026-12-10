import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first, WebP as the fallback, so the optimiser never serves the
    // 1.4 MB source PNGs to a browser that can take something smaller.
    formats: ['image/avif', 'image/webp'],
    // Optimised derivatives are immutable in practice; cache them for 30 days
    // instead of the 60-second default.
    minimumCacheTTL: 2_592_000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'alkota.com',
      },
      {
        protocol: 'https',
        hostname: 'alkota.co.uk',
      },
      {
        protocol: 'https',
        hostname: 'xohftjaohhkwgxdnouoo.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'pulpjomffnwtivqyqyam.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'easttnchemicals.com',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/parts',
        destination: '/parts-attachments',
        permanent: true,
      },
      {
        source: '/studio/:path*',
        destination: '/admin/login',
        permanent: false,
      },
      {
        source: '/tools/mess-quest',
        destination: '/tools/machine-match',
        permanent: true,
      },
      {
        source: '/wash-plants',
        destination: '/wash-plant',
        permanent: true,
      },
      {
        source: '/machines/wash-plants',
        destination: '/wash-plant',
        permanent: true,
      },
      {
        source: '/water-recovery-skids',
        destination: '/water-treatment',
        permanent: true,
      },
      {
        source: '/machines/water-recovery-skids',
        destination: '/water-treatment',
        permanent: true,
      },
      {
        source: '/machines/water-treatment',
        destination: '/water-treatment',
        permanent: true,
      },
      {
        source: '/water-recovery',
        destination: '/water-treatment',
        permanent: true,
      },
      {
        source: '/machines/trailers',
        destination: '/trailers',
        permanent: true,
      },
      {
        source: '/machines/trailers/configure',
        destination: '/trailers/configure',
        permanent: true,
      },
      {
        source: '/bespoke-trailers',
        destination: '/trailers',
        permanent: true,
      },
      {
        source: '/pressure-washer-trailers',
        destination: '/trailers',
        permanent: true,
      },
    ];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
