/** @type {import('next').NextConfig} */
import i18nConfig from "./next-i18next.config.cjs";
const nextConfig = {
  reactCompiler: true,
  reactStrictMode: true,
  trailingSlash: true,
  i18n: i18nConfig.i18n,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "files.pikonline.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pikfilemanager.rossmann.com.tr",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
