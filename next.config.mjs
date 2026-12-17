/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: '.next',
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@mui/icons-material',
      '@mui/material',
      'date-fns',
      'recharts',
      'react-icons',
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "holatractor.com",
      },
      {
        protocol: "https",
        hostname: "www.holatractor.com",
      },
      {
        protocol: "https",
        hostname: "holatractor-backend-render.onrender.com",
      },
      {
        protocol: "https",
        hostname: "tractorai.sinsignal.com",
      },
      {
        protocol: "https",
        hostname: "tractorai.sinisgnal.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
      },
      {
        protocol: "https",
        hostname: "example.com",
      },
      {
        protocol: "https",
        hostname: "wallpapercave.com",
      },
      {
        protocol: "https",
        hostname: "holatractor-media-prod.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "holatractor-media-prod.s3.us-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "holadashboard.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "holadashboard.s3.us-west-2.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "holaimagesdata.s3.us-west-2.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "t3.ftcdn.net",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
      {
        protocol: "https",
        hostname: "media.istockphoto.com",
      },
      {
        protocol: "https",
        hostname: "www.hattattraktor.com",
      },
      {
        protocol: "https",
        hostname: "hattattraktor.com",
      },
    ],
  },
};

export default nextConfig;
