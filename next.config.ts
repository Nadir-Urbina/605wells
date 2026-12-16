import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: ['next-sanity'],
  async redirects() {
    return [
      { source: '/our-story', destination: '/about', permanent: false },
      { source: '/plan-your-visit', destination: '/sundays', permanent: false },
    ];
  },
  experimental: {
    taint: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: '/images/**',
      },
    ],
  },
};

export default nextConfig;
