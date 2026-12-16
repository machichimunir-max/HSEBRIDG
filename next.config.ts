import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdfkit"],
  async redirects() {
    return [
      {
        source: "/recrutement",
        destination: "/conseil-hse",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
