/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export', // 啟用靜態導出，完美解決 SSR 相容性問題，且可直接部署至 Vercel
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true, // 靜態導出必須停用預設的圖片優化
  }
};
export default nextConfig;
