// ponytail: Minimal configuration to transpile local packages for production builds
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@arenaos/db', '@arenaos/ui', '@arenaos/lib'],
};

module.exports = nextConfig;
