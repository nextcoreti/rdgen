/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // scripts/deploy.sh builds into .next-new and swaps it in when done,
  // so the running panel never serves a half-built .next.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:4000/api/:path*',
      },
      {
        source: '/swagger-api',
        destination: 'http://127.0.0.1:4000/api-docs',
      },
      {
        source: '/swagger.json',
        destination: 'http://127.0.0.1:4000/swagger.json',
      },
    ];
  },
};

module.exports = nextConfig;
