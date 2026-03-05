/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  serverExternalPackages: ['mammoth', 'pdf-parse', 'xlsx'],
};

export default nextConfig;
