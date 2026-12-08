import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
    if (
        request.method !== "GET" ||
        request.headers.get("rsc") === "1" ||
        request.headers.get("next-router-prefetch") === "1"
    ) {
        return NextResponse.next();
    }

    const { nextUrl } = request;
    if (!nextUrl.searchParams.has("token")) {
        return NextResponse.next();
    }

    const token = nextUrl.searchParams.get("token");
    const cleanUrl = nextUrl.clone();
    cleanUrl.searchParams.delete("token");

    const response = NextResponse.redirect(cleanUrl);

    if (token && token !== "null" && token !== "undefined") {
        response.cookies.set("chase_token", token, {
            path: "/",
            secure: nextUrl.protocol === "https:",
            sameSite: "lax",
        });
    }

    return response;
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|images/|manifest.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
    ],
};
