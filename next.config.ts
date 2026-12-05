import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  reactCompiler: true,
  serverExternalPackages: ["@google/genai"],
  turbopack: {
    root: path.resolve(process.cwd()),
  },
};

export default nextConfig;
