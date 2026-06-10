import { supabaseClient } from "../../supabase/supabaseClient";
import { isValidEmail, normalizeAuthInput } from "../../utils/regEx";

const USERS_TABLE = "users";

const buildProfileFromAuthUser = (user) => {
  if (!user) return null;

  const displayName =
    user.user_metadata?.display_name ||
    user.user_metadata?.userName ||
    user.email?.split("@")[0] ||
    "User";

  return {
    id: user.id,
    display_name: displayName,
    userName: displayName,
    email: user.email,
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
    .select("id,display_name,email,created_at,updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(normalizeAuthError(error));
  }

  return data ? { ...data, userName: data.display_name } : null;
};

export const upsertUserProfile = async ({ id, userName, display_name, email }) => {
  const displayName = display_name || userName;
  const payload = {
    id,
    display_name: displayName,
    email,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabaseClient
    .from(USERS_TABLE)
    .upsert(payload, { onConflict: "id" })
    .select("id,display_name,email,created_at,updated_at")
    .single();

  if (error) {
    throw new Error(normalizeAuthError(error));
  }

  return { ...data, userName: data.display_name };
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

  const fallbackProfile = buildProfileFromAuthUser(data.user);
  let profile = fallbackProfile;

  try {
    profile =
      (await getUserProfile(data.user?.id)) ||
      (await upsertUserProfile(fallbackProfile));
  } catch {
    profile = fallbackProfile;
  }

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

export const logoutUser = async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    throw new Error(normalizeAuthError(error));
  }
};
