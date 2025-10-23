import { NextResponse } from "next/server";

export function middleware(req) {
  const { pathname } = req.nextUrl;
  const auth = req.cookies.get("auth")?.value;
  const authClient = req.cookies.get("auth_client")?.value;

  // Block logged-in users from accessing login/register
  if (auth === "1" && authClient === "1" && (pathname === "/login" || pathname === "/register")) {
    const url = req.nextUrl.clone();
    url.pathname = "/profile";
    url.searchParams.set("blocked", "1");
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register"],
};
