import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Les téléversements de PDF et d'images passent par des actions serveur.
      bodySizeLimit: '25mb',
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.ufs.sh', // your domain
        port: '', // leave empty unless you use a custom port
        pathname: '/**', // all paths under this domain
      },
      {
        protocol: 'https',
        hostname: '*.unsplash.com', // your domain
        port: '', // leave empty unless you use a custom port
        pathname: '/**', // all paths under this domain
      },
    ],
  },
};

export default withNextIntl(nextConfig);
