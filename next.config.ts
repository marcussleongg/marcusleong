import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'tkjujwzxozukhsrntaij.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/media/**',
      },
    ],
  },
  // Serves the public Supabase media bucket from this site's own domain
  async rewrites() {
    return [
      {
        source: '/files/:path*',
        destination: 'https://tkjujwzxozukhsrntaij.supabase.co/storage/v1/object/public/media/:path*',
      },
      // Proxies PostHog through this domain so ad blockers don't drop analytics.
      // The path is deliberately generic: blocklists match names like "ingest" or "posthog".
      {
        source: '/relay/static/:path*',
        destination: 'https://us-assets.i.posthog.com/static/:path*',
      },
      {
        source: '/relay/array/:path*',
        destination: 'https://us-assets.i.posthog.com/array/:path*',
      },
      {
        source: '/relay/:path*',
        destination: 'https://us.i.posthog.com/:path*',
      },
    ];
  },
  // PostHog API paths use trailing slashes; Next's redirect would break them
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
