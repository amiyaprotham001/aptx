import type { NextConfig } from "next";

const serverActionAllowedOrigins =
  (process.env.NODE_ENV === "development"
    ? process.env.DEV_SERVER_ACTION_ALLOWED_ORIGINS
    : process.env.SERVER_ACTION_ALLOWED_ORIGINS
  )
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean) ?? [];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      allowedOrigins: serverActionAllowedOrigins,
    },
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
