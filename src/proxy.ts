import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOGIN_PATH = "/";

const isTokenExpired = (token: string): boolean => {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return true;
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as { exp?: number };

    if (typeof payload.exp !== "number") {
      return false;
    }

    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

export function proxy(request: NextRequest) {
  const accessToken = request.cookies.get("accessToken")?.value;

  if (!accessToken || isTokenExpired(accessToken)) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    const response = NextResponse.redirect(loginUrl);

    if (accessToken) {
      response.cookies.delete("accessToken");
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
