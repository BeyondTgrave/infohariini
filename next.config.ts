import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Output mandiri untuk Docker: .next/standalone/server.js + node_modules minimal.
  output: "standalone",
  poweredByHeader: false,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
