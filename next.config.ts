import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Alamat lama diarahkan ke dua halaman utama.
  async redirects() {
    const toDaily = ["/ai-prediction", "/dispatch", "/micro-dispatch", "/digital-twin", "/infrastructure"];
    return [
      ...toDaily.map((source) => ({ source, destination: "/", permanent: false })),
      { source: "/simulation", destination: "/atur-skenario", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;