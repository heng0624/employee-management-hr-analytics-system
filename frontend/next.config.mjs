/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
   allowedDevOrigins: [
    "192.168.0.7",
    "192.168.0.194",
  ],

};

export default nextConfig;