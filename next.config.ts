
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Ensure the entire R3F ecosystem is transpiled as a single module graph to prevent reconciler duplication.
  transpilePackages: [
    'three', 
    '@react-three/fiber', 
    '@react-three/drei', 
    '@react-spring/three',
    '@react-spring/animated',
    '@react-spring/core',
    '@react-spring/shared'
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
