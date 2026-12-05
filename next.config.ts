import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Keep pages you just visited in the browser's router cache for 30s, so
    // switching back and forth between tabs is instant. Booking, task and
    // problem actions call revalidatePath, which clears this cache at once.
    staleTimes: { dynamic: 30 },
  },
};

export default nextConfig;
