import { supabaseClient } from "../../supabase/supabaseClient";
import { isValidEmail, normalizeAuthInput } from "../../utils/regEx";

const USERS_TABLE = "users";
const AUTH_LOCALES = ["en", "de", "ka"];

const buildProfileFromAuthUser = (user) => {
  if (!user) return null;

  const displayName =
    user.user_metadata?.display_name ||
    user.user_metadata?.userName ||
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "User";
  const imageUrl =
    user.user_metadata?.user_avatar ||
    user.user_metadata?.image_url ||
    user.user_metadata?.avatar_url ||
    user.user_metadata?.picture ||
    null;

  return {
    id: user.id,
    display_name: displayName,
    userName: displayName,
    email: user.email,
    image_url: imageUrl ? { sm: imageUrl, md: imageUrl } : null,
    is_admin: false,
  };
};

const normalizeAuthError = (error) => {
  if (!error) return "Something went wrong. Please try again.";

  const message = String(error.message ?? error).toLowerCase();

  if (message.includes("invalid login credentials")) {
    return "Invalid email or password.";
  }

  if (message.includes("already registered") || message.includes("already exists")) {
    return "This email is already registered.";
  }

  return error.message ?? "Something went wrong. Please try again.";
};

export const getUserProfile = async (userId) => {
  if (!userId) return null;

  const { data, error } = await supabaseClient
    .from(USERS_TABLE)
    .select("id,display_name,email,image_url,is_admin,country,city,address,phone_number,created_at,updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(normalizeAuthError(error));
  }

  return data
    ? {
        ...data,
        avatar_sm: data.image_url?.sm || null,
        avatar_md: data.image_url?.md || data.image_url?.sm || null,
        userName: data.display_name,
      }
    : null;
};

export const upsertUserProfile = async ({
  id,
  userName,
  display_name,
  email,
  image_url,
}) => {
  const displayName = display_name || userName;

  if (!id || !displayName || !email) {
    throw new Error("Missing profile details.");
  }

  const payload = {
    id,
    display_name: displayName,
    email,
    image_url: image_url || null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabaseClient
    .from(USERS_TABLE)
    .upsert(payload, { onConflict: "id" })
    .select("id,display_name,email,image_url,is_admin,country,city,address,phone_number,created_at,updated_at")
    .single();

  if (error) {
    throw new Error(normalizeAuthError(error));
  }

  return {
    ...data,
    avatar_sm: data.image_url?.sm || null,
    avatar_md: data.image_url?.md || data.image_url?.sm || null,
    userName: data.display_name,
  };
};

export const ensureUserProfile = async (user, { throwOnError = false } = {}) => {
  const fallbackProfile = buildProfileFromAuthUser(user);

  if (!fallbackProfile?.id) return fallbackProfile;

  try {
    return (
      (await getUserProfile(fallbackProfile.id)) ||
      (await upsertUserProfile(fallbackProfile))
    );
  } catch (error) {
    if (throwOnError) {
      throw error;
    }

    return fallbackProfile;
  }
};

export const ensureSessionProfile = async (session, options) => {
  const profile = await ensureUserProfile(session?.user, options);

  return {
    user: session?.user ?? null,
    session,
    profile,
  };
};

const getOAuthRedirectUrl = () => {
  if (typeof window === "undefined") return undefined;

  const [firstPathSegment] = window.location.pathname.split("/").filter(Boolean);
  const localePrefix = AUTH_LOCALES.includes(firstPathSegment)
    ? `/${firstPathSegment}`
    : "";
  const callbackPath = `${localePrefix}/auth/callback`;

  return `${window.location.origin}${callbackPath}`;
};

export const signInWithGoogle = async () => {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: getOAuthRedirectUrl(),
      queryParams: {
        prompt: "select_account",
      },
    },
  });

  if (error) {
    throw new Error(normalizeAuthError(error));
  }
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = normalizeAuthInput(email).toLowerCase();

  if (!isValidEmail(normalizedEmail)) {
    throw new Error("Enter a valid email address.");
  }

  if (!password) {
    throw new Error("Enter your password.");
  }

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error) {
    throw new Error(normalizeAuthError(error));
  }

  const profile = await ensureUserProfile(data.user);

  return {
    user: data.user,
    session: data.session,
    profile,
  };
};

export const registerUser = async ({ userName, email, password }) => {
  const normalizedUserName = normalizeAuthInput(userName);
  const normalizedEmail = normalizeAuthInput(email).toLowerCase();

  if (!normalizedUserName) {
    throw new Error("Enter a username.");
  }

  if (!isValidEmail(normalizedEmail)) {
    throw new Error("Enter a valid email address.");
  }

  if (!password) {
    throw new Error("Create a password.");
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      data: {
        userName: normalizedUserName,
        display_name: normalizedUserName,
      },
    },
  });

  if (error) {
    throw new Error(normalizeAuthError(error));
  }

  const fallbackProfile = {
    id: data.user?.id,
    display_name: normalizedUserName,
    userName: normalizedUserName,
    email: normalizedEmail,
    image_url: null,
    is_admin: false,
  };

  let profile = fallbackProfile;

  if (data.session && data.user?.id) {
    try {
      profile = await upsertUserProfile(fallbackProfile);
    } catch {
      profile = fallbackProfile;
    }
  }

  return {
    user: data.user,
    session: data.session,
    profile,
  };
};

export const getCurrentAuthSession = async () => {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    throw new Error(normalizeAuthError(error));
  }

  return data.session;
};

export const exchangeOAuthCodeForSession = async (code) => {
  if (!code) {
    return ensureSessionProfile(await getCurrentAuthSession());
  }

  const { data, error } = await supabaseClient.auth.exchangeCodeForSession(code);

  if (error) {
    throw new Error(normalizeAuthError(error));
  }

  return ensureSessionProfile(data.session, { throwOnError: true });
};

export const logoutUser = async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    throw new Error(normalizeAuthError(error));
  }
};
