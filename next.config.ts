import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: process.cwd(),
  },
  // The world moved from /cabin, and two case studies came off the site; links already shared still arrive.
  redirects() {
    return [
      { source: "/cabin", destination: "/my-world", permanent: true },
      { source: "/work/kairo", destination: "/", permanent: false },
      { source: "/work/quill-and-pigeon", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
