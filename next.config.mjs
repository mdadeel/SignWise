/** @type {import('next').NextConfig} */
const nextConfig = {
  // `next build` lints the same folders as `npm run lint`.
  eslint: { dirs: ["app", "lib", "scripts", "tests"] },
  typescript: { ignoreBuildErrors: false }
};

export default nextConfig;
