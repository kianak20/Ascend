import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = ["/dashboard", "/onboarding", "/settings", "/profile"];
const guestRoutes = ["/login", "/signup", "/auth"];

export function proxy(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get("ascend_session")?.value);
  const path = request.nextUrl.pathname;

  if (protectedRoutes.some((route) => path.startsWith(route)) && !hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (guestRoutes.some((route) => path.startsWith(route)) && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*", "/settings/:path*", "/profile/:path*", "/login", "/signup", "/auth"]
};

