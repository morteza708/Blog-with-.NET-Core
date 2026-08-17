import type { NextConfig } from "next";

function uploadRemotePattern() {
  const raw = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const url = new URL(raw);
  return {
    protocol: url.protocol.replace(":", "") as "http" | "https",
    hostname: url.hostname,
    ...(url.port ? { port: url.port } : {}),
    pathname: "/uploads/**",
  };
}

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [uploadRemotePattern()],
  },
};

export default nextConfig;
