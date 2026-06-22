const REVIEWS_TABLE = "reviews";
const USERS_TABLE = "users";
const REVIEW_IMAGES_BUCKET = "hat_feedback_images";
const REVIEW_COLUMNS =
  "id,hat_id,user_id,title,content,rating,image,created_at,updated_at";

const parseReviewImage = (value) => {
  if (!value) return null;

  if (typeof value !== "string") return value;

  try {
    const parsed = JSON.parse(value);
    return parsed?.md ? parsed : { sm: parsed?.sm || value, md: value };
  } catch {
    return { sm: value, md: value };
  }
};

const normalizeReviewImages = (image) => {
  if (!image) return [];

  if (Array.isArray(image)) {
    return image.map(parseReviewImage).filter(Boolean);
  }

  const parsedImage = parseReviewImage(image);

  return parsedImage ? [parsedImage] : [];
};

const normalizeReview = (review, profile) => ({
  ...review,
  rating: Number(review.rating || 0),
  images: normalizeReviewImages(review.image),
  user: {
    id: review.user_id,
    display_name: profile?.display_name || "La Fidelite customer",
    image_url: profile?.image_url || null,
    avatar_sm: profile?.image_url?.sm || null,
    avatar_md: profile?.image_url?.md || profile?.image_url?.sm || null,
  },
});

const fileToBuffer = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

const getPublicUrl = (bucket, path) => {
  const {
    data: { publicUrl },
  } = bucket.getPublicUrl(path);

  return publicUrl;
};

const uploadReviewImageVariant = async ({
  supabaseAdmin,
  reviewId,
  index,
  variant,
  file,
}) => {
  const bucket = supabaseAdmin.storage.from(REVIEW_IMAGES_BUCKET);
  const path = `${reviewId}/review-${index}-${variant}.webp`;

  await bucket.remove([path]);

  const { error } = await bucket.upload(path, await fileToBuffer(file), {
    contentType: "image/webp",
    upsert: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  return getPublicUrl(bucket, path);
};

const uploadReviewImages = async ({ supabaseAdmin, reviewId, files }) => {
  if (!files?.length) return null;

  const uploaded = await Promise.all(
    files.slice(0, 4).map(async (fileSet, index) => {
      if (!fileSet?.sm || !fileSet?.md) return null;

      const [sm, md] = await Promise.all([
        uploadReviewImageVariant({
          supabaseAdmin,
          reviewId,
          index,
          variant: "sm",
          file: fileSet.sm,
        }),
        uploadReviewImageVariant({
          supabaseAdmin,
          reviewId,
          index,
          variant: "md",
          file: fileSet.md,
        }),
      ]);

      return { sm, md };
    }),
  );

  return uploaded.filter(Boolean);
};

const getProfilesByIds = async (supabaseAdmin, userIds) => {
  const ids = [...new Set(userIds.filter(Boolean))];

  if (!ids.length) return new Map();

  const { data, error } = await supabaseAdmin
    .from(USERS_TABLE)
    .select("id,display_name,image_url")
    .in("id", ids);

  if (error) {
    throw new Error(error.message);
  }

  return new Map((data || []).map((profile) => [profile.id, profile]));
};

export const reviewPayloadFromFormData = (formData) => ({
  hat_id: String(formData.get("hatId") || "").trim(),
  title: String(formData.get("title") || "").trim() || null,
  content: String(formData.get("content") || "").trim() || null,
  rating: Number(formData.get("rating") || 0),
});

export const reviewFilesFromFormData = (formData) => {
  const sm = formData.getAll("image_sm").filter((file) => file?.size);
  const md = formData.getAll("image_md").filter((file) => file?.size);

  return sm
    .map((file, index) => ({
      sm: file,
      md: md[index],
    }))
    .filter((fileSet) => fileSet.sm && fileSet.md)
    .slice(0, 4);
};

export const getHatReviewSummary = async ({ supabaseAdmin, hatId }) => {
  if (!hatId) {
    throw new Error("Hat id is required.");
  }

  const { data, error } = await supabaseAdmin
    .from(REVIEWS_TABLE)
    .select(REVIEW_COLUMNS)
    .eq("hat_id", hatId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const reviews = data || [];
  const profiles = await getProfilesByIds(
    supabaseAdmin,
    reviews.map((review) => review.user_id),
  );
  const normalizedReviews = reviews.map((review) =>
    normalizeReview(review, profiles.get(review.user_id)),
  );
  const total = normalizedReviews.length;
  const ratingTotal = normalizedReviews.reduce(
    (sum, review) => sum + review.rating,
    0,
  );
  const averageRating = total ? ratingTotal / total : 0;
  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: normalizedReviews.filter(
      (review) => Math.round(review.rating) === rating,
    ).length,
  }));

  return {
    averageRating,
    total,
    ratingCounts,
    reviews: normalizedReviews.slice(0, 5),
  };
};

export const upsertHatReview = async ({
  supabaseAdmin,
  payload,
  userId,
  files,
}) => {
  if (!userId) {
    throw new Error("Unauthorized");
  }

  if (!payload.hat_id) {
    throw new Error("Hat id is required.");
  }

  if (
    !Number.isInteger(payload.rating) ||
    payload.rating < 1 ||
    payload.rating > 5
  ) {
    throw new Error("Choose a rating from 1 to 5.");
  }

  const { data: existing, error: existingError } = await supabaseAdmin
    .from(REVIEWS_TABLE)
    .select("id,image")
    .eq("hat_id", payload.hat_id)
    .eq("user_id", userId)
    .maybeSingle();

  if (existingError) {
    throw new Error(existingError.message);
  }

  if (existing) {
    throw new Error("You have already reviewed this hat.");
  }

  const reviewId = existing?.id || crypto.randomUUID();
  const images = await uploadReviewImages({
    supabaseAdmin,
    reviewId,
    files,
  });
  const nextPayload = {
    id: reviewId,
    hat_id: payload.hat_id,
    user_id: userId,
    title: payload.title,
    content: payload.content,
    rating: payload.rating,
    updated_at: new Date().toISOString(),
  };

  if (images) {
    nextPayload.image = images;
  } else if (!existing) {
    nextPayload.image = [];
  }

  const { data, error } = await supabaseAdmin
    .from(REVIEWS_TABLE)
    .upsert(nextPayload, {
      onConflict: "hat_id,user_id",
    })
    .select(REVIEW_COLUMNS)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const profiles = await getProfilesByIds(supabaseAdmin, [userId]);

  return normalizeReview(data, profiles.get(userId));
};

export const fetchHatReviews = async (hatId, { force = false } = {}) => {
  if (!hatId)
    return { averageRating: 0, total: 0, ratingCounts: [], reviews: [] };

  const response = await fetch(
    `/api/hats/hat-reviews?hatId=${encodeURIComponent(hatId)}${
      force ? `&v=${Date.now()}` : ""
    }`,
    {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    },
  );
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Unable to load reviews.");
  }

  return payload;
};

export const createHatReview = async ({
  hatId,
  title,
  content,
  rating,
  images,
}) => {
  const formData = new FormData();

  formData.set("hatId", hatId);
  formData.set("title", title || "");
  formData.set("content", content || "");
  formData.set("rating", String(rating));

  images.forEach((image) => {
    formData.append("image_sm", image.sm);
    formData.append("image_md", image.md);
  });

  const response = await fetch("/api/hats/hat-reviews", {
    method: "POST",
    credentials: "same-origin",
    body: formData,
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Unable to save review.");
  }

  return payload;
};
