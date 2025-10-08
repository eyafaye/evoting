import { NextRequest, NextResponse } from "next/server";

const allowedOrigins = [
  "https://election-ms-web.vercel.app",
  // you can add localhost during dev, etc.
];

const corsHeaders = {
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS,PUT,DELETE",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export function middleware(request: NextRequest) {
  const origin = request.headers.get("origin") ?? "";

  const isAllowed = allowedOrigins.includes(origin);
  
  // If this is a preflight (OPTIONS) request, respond here:
  if (request.method === "OPTIONS") {
    const res = NextResponse.json(null, {
      status: 204,
      headers: {
        ...(isAllowed && { "Access-Control-Allow-Origin": origin }),
        ...corsHeaders,
      },
    });
    return res;
  }

  // for non-OPTIONS requests
  const response = NextResponse.next();

  if (isAllowed) {
    response.headers.set("Access-Control-Allow-Origin", origin);
  }
  // set other CORS headers
  Object.entries(corsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}

// Limit which paths the middleware applies to (e.g. your TRPC or API routes)
export const config = {
  matcher: ["/trpc/:path*", "/api/:path*"],
};
