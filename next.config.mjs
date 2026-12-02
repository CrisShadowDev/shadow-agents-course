/** @type {import('next').NextConfig} */
const nextConfig = {
  // The course guide lives in content/course-guide.md, outside
  // public/, and is streamed only by the payment-gated download
  // route. Trace it into that route's serverless bundle (and the
  // success page's, which shares the delivery module graph).
  outputFileTracingIncludes: {
    "/api/download": ["./content/course-guide.md"],
    "/success": ["./content/course-guide.md"],
  },
};

export default nextConfig;
