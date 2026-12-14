import type { NextConfig } from "next";

const hostnames = [
  "res.cloudinary.com",
  "images.unsplash.com",
  "cdn.sanity.io",
];

const nextConfig: NextConfig = {
  /* config options here */

  images: {
    remotePatterns: hostnames.map((hostname) => ({
      protocol: "https",
      hostname,
    })),
  },
};

export default nextConfig;
