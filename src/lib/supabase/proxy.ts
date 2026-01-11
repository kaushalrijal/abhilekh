// lib/supabase/proxy.ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";

// 🔥 Add your protected paths logic here
const rawProtected = process.env.NEXT_PUBLIC_PROTECTED_PATHS || '/protected'
const PROTECTED_PREFIXES = rawProtected
  .split(',')
  .map((p) => p.trim().replace(/\/$/, ''))
  .filter(Boolean)

const isProtectedPath = (pathname: string) =>
  PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  console.log("coming in supabase")

  if (!hasEnvVars) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;

  // Skip auth routes
  if (pathname.startsWith("/auth")) {
    return supabaseResponse;
  }

  // Handle API routes
  if (pathname.startsWith("/api")) {
    // Skip authentication check for auth-related API routes
    const publicApiRoutes = ["/api/auth"];
    const isPublicApi = publicApiRoutes.some(route =>
      pathname.startsWith(route)
    );

    // Define which API routes require auth
    const protectedApiRoutes = ["/api/posts", "/api/profile", "/api/comments"];
    const isProtectedApi = protectedApiRoutes.some(route =>
      pathname.startsWith(route)
    );

    if (isProtectedApi && !user) {
      // Return 401 for protected API routes without auth
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (user) {
      // Set headers for authenticated requests
      supabaseResponse.headers.set("x-user-id", user.id);
      supabaseResponse.headers.set("x-user-email", user.email || "");
    }

    return supabaseResponse;
  }

  console.log(pathname, PROTECTED_PREFIXES)

  // Handle page routes - redirect to login if not authenticated
  if (!user && isProtectedPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}