import type { NextConfig } from "next";

function remotePatternFromUrl(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
      pathname: "/**",
    };
  } catch {
    return null;
  }
}

const remotePatterns = [
  remotePatternFromUrl(process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL),
  remotePatternFromUrl(process.env.NEXT_PUBLIC_API_BASE_URL),
  { protocol: "https" as const, hostname: "assets.pakfrichicks.com", pathname: "/**" },
  { protocol: "https" as const, hostname: "d41c7a1a470b85c37a412d5065a04bfa.r2.cloudflarestorage.com", pathname: "/**" },
  { protocol: "http" as const, hostname: "127.0.0.1", port: "7634", pathname: "/uploads/**" },
  { protocol: "http" as const, hostname: "localhost", port: "7634", pathname: "/uploads/**" },
].filter(Boolean) as NonNullable<NextConfig["images"]>["remotePatterns"];

const nextConfig: NextConfig = {
  images: {
    remotePatterns,
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
