import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { routing } from "./app/i18n/routing";

const intlMiddleware = createMiddleware(routing);
const PROTECTED_SEGMENTS = new Set(["dashboard", "admin-dashboard"]);

const getEffectivePath = (pathname) => {
  const segments = pathname.split("/").filter(Boolean);
  const locale = routing.locales.includes(segments[0]) ? segments[0] : null;
  const pathSegments = locale ? segments.slice(1) : segments;

  return {
    locale,
    segment: pathSegments[0] || "",
  };
};

const getHomeUrl = (request, locale) => {
  const url = request.nextUrl.clone();
  url.pathname = locale ? `/${locale}` : "/";
  url.search = "";
  return url;
};

const createSupabaseProxyClient = (request, response) =>
  createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

export default async function proxy(request) {
  const { locale, segment } = getEffectivePath(request.nextUrl.pathname);
  const response = intlMiddleware(request);

  if (!PROTECTED_SEGMENTS.has(segment)) {
    return response;
  }

  const supabase = createSupabaseProxyClient(request, response);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.redirect(getHomeUrl(request, locale));
  }

  if (segment === "admin-dashboard") {
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("is_admin")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile?.is_admin) {
      return NextResponse.redirect(getHomeUrl(request, locale));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
