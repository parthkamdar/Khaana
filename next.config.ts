import type { NextConfig } from "next";
import withSerwistInit from '@serwist/next'

const isDev = process.env.NODE_ENV !== "production"

const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  reloadOnOnline: true,
  disable: isDev,
})

interface WebpackRuleItem {
  test?: { test?: (str: string) => boolean };
  issuer?: unknown;
  resourceQuery?: { not?: unknown[] };
  exclude?: unknown;
  [key: string]: unknown;
}

const nextConfig: NextConfig = {
  turbopack: {},
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  webpack(config) {

    // Grab the existing rule that handles SVG imports
    const fileLoaderRule = config.module.rules.find(
      (rule: unknown): rule is WebpackRuleItem =>
        typeof rule === 'object' &&
        rule !== null &&
        'test' in rule &&
        typeof (rule as WebpackRuleItem).test?.test === 'function' &&
        Boolean((rule as WebpackRuleItem).test?.test?.('.svg')),
    )

    if (fileLoaderRule) {
      config.module.rules.push(
        // Reapply the existing rule, but only for svg imports ending in ?url
        {
          ...fileLoaderRule,
          test: /\.svg$/i,
          resourceQuery: /url/, // *.svg?url
        },
        // Convert all other *.svg imports to React components
        {
          test: /\.svg$/i,
          issuer: fileLoaderRule.issuer,
          resourceQuery: { not: [...(fileLoaderRule.resourceQuery?.not || []), /url/] }, // exclude if *.svg?url
          use: ['@svgr/webpack'],
        },
      )

      // Modify the file loader rule to ignore *.svg, since we have it handled now.
      fileLoaderRule.exclude = /\.svg$/i
    }

    return config
  },
};

export default withSerwist(nextConfig);
