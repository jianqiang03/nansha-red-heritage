import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 名录数据在请求时从 SQLite 读取。关闭缓存组件，避免把条目预渲染进静态壳、管理员修改后仍显示旧内容。
  cacheComponents: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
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
