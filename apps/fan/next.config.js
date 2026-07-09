// ponytail: Transpile workspace dependencies for the public fan client
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@arenaos/db', '@arenaos/ui', '@arenaos/lib'],
};

module.exports = nextConfig;
