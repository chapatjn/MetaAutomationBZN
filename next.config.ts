import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        // Supabase Storage public bucket images
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        // Meta / Facebook CDN images returned by the Graph API
        protocol: "https",
        hostname: "graph.facebook.com",
        pathname: "/**",
      },
      {
        // Instagram CDN
        protocol: "https",
        hostname: "*.cdninstagram.com",
        pathname: "/**",
      },
      {
        // fal.ai generated image storage
        protocol: "https",
        hostname: "*.fal.run",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
