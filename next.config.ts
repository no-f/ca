import type {NextConfig} from "next";

const nextConfig: NextConfig = {
  output: 'export',
  distDir: 'dist',
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['10.12.20.120'],
};

export default nextConfig;
