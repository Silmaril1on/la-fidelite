import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../../lib/supabase/supabaseServer";

const buildProfileFromAuthUser = (user) => {
  const displayName =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.userName ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "User";
  const avatarUrl =
    user?.user_metadata?.image_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    null;

  return {
    id: user.id,
    display_name: displayName,
    email: user.email,
    image_url: avatarUrl ? { sm: avatarUrl, md: avatarUrl } : null,
  };
};

const getRedirectUrl = (requestUrl, path) => {
  const url = new URL(requestUrl);
  url.pathname = path;
  url.search = "";
  return url;
};

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/";
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);

  if (!code) {
    return NextResponse.redirect(getRedirectUrl(request.url, "/login"));
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const redirectUrl = getRedirectUrl(request.url, "/login");
    redirectUrl.searchParams.set("auth_error", error.message);
    return NextResponse.redirect(redirectUrl);
  }

  if (data.user) {
    const profile = buildProfileFromAuthUser(data.user);
    const supabaseAdmin = createSupabaseAdminClient();

    const { error: profileError } = await supabaseAdmin.from("users").upsert(
      {
        ...profile,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (profileError) {
      const redirectUrl = getRedirectUrl(request.url, "/login");
      redirectUrl.searchParams.set("auth_error", profileError.message);
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.redirect(getRedirectUrl(request.url, next));
}
