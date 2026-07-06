const USERS_TABLE = "users";
const AVATAR_BUCKET = "user_avatars";

export const USER_PROFILE_COLUMNS =
  "id,display_name,first_name,last_name,email,is_admin,image_url,country,city,address,phone_number,location_url,created_at,updated_at";

const PROFILE_FIELDS = [
  "display_name",
  "first_name",
  "last_name",
  "country",
  "city",
  "address",
  "phone_number",
  "location_url",
];

export const normalizeProfile = (profile) => {
  if (!profile) return null;

  const imageUrl = profile.image_url || null;

  return {
    ...profile,
    image_url: imageUrl,
    avatar_sm: imageUrl?.sm || null,
    avatar_md: imageUrl?.md || imageUrl?.sm || null,
    userName: profile.display_name,
  };
};

export const getCurrentUser = async (supabase) => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error(error.message);
  }

  return user;
};

export const getUserProfileById = async (supabase, userId) => {
  if (!userId) return null;

  const { data, error } = await supabase
    .from(USERS_TABLE)
    .select(USER_PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeProfile(data);
};

export const getCurrentUserProfile = async (supabase) => {
  const user = await getCurrentUser(supabase);

  if (!user) return null;

  return getUserProfileById(supabase, user.id);
};

export const profilePayloadFromFormData = (formData, mode = "patch") => {
  const payload = {};

  PROFILE_FIELDS.forEach((field) => {
    const value = formData.get(field);

    if (value === null && mode === "patch") return;

    payload[field] = String(value || "").trim() || null;
  });

  return payload;
};

const fileToBuffer = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

const uploadAvatarVariant = async ({ supabaseAdmin, userId, variant, file }) => {
  const path = `${userId}/avatar-${variant}.webp`;
  const bucket = supabaseAdmin.storage.from(AVATAR_BUCKET);

  await bucket.remove([path]);

  const { error } = await bucket.upload(path, await fileToBuffer(file), {
    contentType: "image/webp",
    upsert: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  const {
    data: { publicUrl },
  } = bucket.getPublicUrl(path);

  return publicUrl;
};

export const replaceUserAvatar = async ({ supabaseAdmin, userId, files }) => {
  if (!files?.sm || !files?.md) return null;

  const [sm, md] = await Promise.all([
    uploadAvatarVariant({
      supabaseAdmin,
      userId,
      variant: "sm",
      file: files.sm,
    }),
    uploadAvatarVariant({
      supabaseAdmin,
      userId,
      variant: "md",
      file: files.md,
    }),
  ]);

  return { sm, md };
};

export const updateUserProfile = async ({
  supabaseAdmin,
  userId,
  payload,
  avatarFiles,
}) => {
  const nextPayload = {
    ...payload,
    updated_at: new Date().toISOString(),
  };

  const imageUrl = await replaceUserAvatar({
    supabaseAdmin,
    userId,
    files: avatarFiles,
  });

  if (imageUrl) {
    nextPayload.image_url = imageUrl;
  }

  const { data, error } = await supabaseAdmin
    .from(USERS_TABLE)
    .update(nextPayload)
    .eq("id", userId)
    .select(USER_PROFILE_COLUMNS)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeProfile(data);
};

export const clearUserAvatar = async ({ supabaseAdmin, userId }) => {
  const bucket = supabaseAdmin.storage.from(AVATAR_BUCKET);
  await bucket.remove([
    `${userId}/avatar-sm.webp`,
    `${userId}/avatar-md.webp`,
  ]);

  const { data, error } = await supabaseAdmin
    .from(USERS_TABLE)
    .update({
      image_url: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select(USER_PROFILE_COLUMNS)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeProfile(data);
};
