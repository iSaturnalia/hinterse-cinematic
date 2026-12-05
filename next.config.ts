import type { NextConfig } from 'next';

const publishingPages = process.env.HINTERSE_PAGES === '1';

const config: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  ...(publishingPages ? { output: 'export', trailingSlash: true } : {
    async headers() {
      return [{ source: '/:path*', headers: [
        { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
      ] }];
    },
  }),
  poweredByHeader: false,
  devIndicators: false,
  outputFileTracingExcludes: { '/*': ['./assets/**/*', './output/**/*'] },
};
export default config;
