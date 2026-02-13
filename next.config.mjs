/** @type {import('next').NextConfig} */
const nextConfig = {
	output: 'standalone',
	serverExternalPackages: ['pg'],
	experimental: {
		optimizePackageImports: ['@mantine/core', '@mantine/hooks', '@mantine/notifications', 'recharts'],
	},
};

export default nextConfig;
