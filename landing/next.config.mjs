/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // Legacy field-service routes — temporary until dedicated pages are built
      { source: '/features',  destination: '/#how-it-works',    permanent: false },
      { source: '/compare',   destination: '/contact',           permanent: false },
      { source: '/verticals', destination: '/contact',           permanent: false },
    ];
  },
};

export default nextConfig;
