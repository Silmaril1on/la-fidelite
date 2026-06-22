const HATS_TABLE = "hats";
const HATS_BUCKET = "hats";
const MAX_GALLERY_IMAGES = 6;

const HAT_TEXT_FIELDS = ["name", "slug", "description", "sale_perc"];
const HAT_NUMBER_FIELDS = {
  price: { fallback: null },
  count: { fallback: 0 },
  edition: { fallback: null },
};
const HAT_ARRAY_FIELDS = ["category", "quality", "color", "details"];
const HAT_BOOLEAN_FIELDS = [
  "sale",
  "best_selling",
  "new_collection",
  "is_active",
];

const parseJson = (value, fallback) => {
  if (!value) return fallback;
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const parseBoolean = (value) => value === true || value === "true";

const isDuplicateSlugError = (error) =>
  error?.code === "23505" || error?.message?.includes("hats_slug_key");

const assertSlugIsAvailable = async ({ supabaseAdmin, slug, excludeId }) => {
  if (!slug) {
    throw new Error("Slug is required.");
  }

  let query = supabaseAdmin.from(HATS_TABLE).select("id").eq("slug", slug);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (data) {
    throw new Error("This hat slug already exists. Choose a unique slug.");
  }
};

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

const uploadHatVariant = async ({ supabaseAdmin, hatId, path, file }) => {
  const bucket = supabaseAdmin.storage.from(HATS_BUCKET);
  const fullPath = `${hatId}/${path}`;

  await bucket.remove([fullPath]);

  const { error } = await bucket.upload(fullPath, await fileToBuffer(file), {
    contentType: "image/webp",
    upsert: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  return getPublicUrl(bucket, fullPath);
};

const uploadMainImage = async ({ supabaseAdmin, hatId, files }) => {
  if (!files?.sm || !files?.md || !files?.lg) return null;

  const [sm, md, lg] = await Promise.all([
    uploadHatVariant({
      supabaseAdmin,
      hatId,
      path: "main-sm.webp",
      file: files.sm,
    }),
    uploadHatVariant({
      supabaseAdmin,
      hatId,
      path: "main-md.webp",
      file: files.md,
    }),
    uploadHatVariant({
      supabaseAdmin,
      hatId,
      path: "main-lg.webp",
      file: files.lg,
    }),
  ]);

  return { sm, md, lg };
};

const uploadGallery = async ({ supabaseAdmin, hatId, files }) => {
  if (!files?.length) return null;

  const bucket = supabaseAdmin.storage.from(HATS_BUCKET);
  const stalePaths = Array.from({ length: MAX_GALLERY_IMAGES }).flatMap(
    (_, index) => [
      `${hatId}/gallery-${index}-sm.webp`,
      `${hatId}/gallery-${index}-lg.webp`,
    ],
  );

  await bucket.remove(stalePaths);

  return Promise.all(
    files.slice(0, MAX_GALLERY_IMAGES).map(async (item, index) => {
      const [sm, lg] = await Promise.all([
        uploadHatVariant({
          supabaseAdmin,
          hatId,
          path: `gallery-${index}-sm.webp`,
          file: item.sm,
        }),
        uploadHatVariant({
          supabaseAdmin,
          hatId,
          path: `gallery-${index}-lg.webp`,
          file: item.lg,
        }),
      ]);

      return { sm, lg };
    }),
  );
};

const updateGalleryFromSlots = async ({
  supabaseAdmin,
  hatId,
  existing = [],
  files = [],
}) => {
  const bucket = supabaseAdmin.storage.from(HATS_BUCKET);
  const fileByIndex = new Map(files.map((item) => [item.index, item]));
  const stalePaths = Array.from({ length: MAX_GALLERY_IMAGES }).flatMap(
    (_, index) => {
      const hasReplacement = fileByIndex.has(index);
      const hasExisting = Boolean(existing[index]);

      if (hasExisting && !hasReplacement) return [];

      return [
        `${hatId}/gallery-${index}-sm.webp`,
        `${hatId}/gallery-${index}-lg.webp`,
      ];
    },
  );

  if (stalePaths.length) {
    await bucket.remove(stalePaths);
  }

  const nextGallery = await Promise.all(
    Array.from({ length: MAX_GALLERY_IMAGES }).map(async (_, index) => {
      const replacement = fileByIndex.get(index);

      if (!replacement) return existing[index] || null;

      const [sm, lg] = await Promise.all([
        uploadHatVariant({
          supabaseAdmin,
          hatId,
          path: `gallery-${index}-sm.webp`,
          file: replacement.sm,
        }),
        uploadHatVariant({
          supabaseAdmin,
          hatId,
          path: `gallery-${index}-lg.webp`,
          file: replacement.lg,
        }),
      ]);

      return { sm, lg };
    }),
  );

  return nextGallery.filter(Boolean);
};

const removeHatStorage = async (supabaseAdmin, hatId) => {
  const bucket = supabaseAdmin.storage.from(HATS_BUCKET);
  const paths = [
    `${hatId}/main-sm.webp`,
    `${hatId}/main-md.webp`,
    `${hatId}/main-lg.webp`,
    ...Array.from({ length: MAX_GALLERY_IMAGES }).flatMap((_, index) => [
      `${hatId}/gallery-${index}-sm.webp`,
      `${hatId}/gallery-${index}-lg.webp`,
    ]),
  ];

  await bucket.remove(paths);
};

const normalizeHat = (hat) => {
  if (!hat) return null;

  const image = parseJson(hat.image, hat.image || null);
  const gallery = Array.isArray(hat.gallery) ? hat.gallery : [];

  return {
    ...hat,
    image,
    gallery,
    category: Array.isArray(hat.category) ? hat.category : [],
    quality: Array.isArray(hat.quality) ? hat.quality : [],
    color: Array.isArray(hat.color) ? hat.color : [],
    sizes: Array.isArray(hat.sizes) ? hat.sizes : [],
    details: Array.isArray(hat.details) ? hat.details : [],
    rating_stats: parseJson(hat.rating_stats, hat.rating_stats || null),
  };
};

export const hatsPayloadFromFormData = (formData, mode = "patch") => {
  const payload = {};

  HAT_TEXT_FIELDS.forEach((field) => {
    const value = formData.get(field);

    if (value === null && mode === "patch") return;

    payload[field] = String(value || "").trim() || null;
  });

  Object.entries(HAT_NUMBER_FIELDS).forEach(([field, config]) => {
    const value = formData.get(field);

    if (value === null && mode === "patch") return;

    payload[field] = value ? Number(value) : config.fallback;
  });

  HAT_BOOLEAN_FIELDS.forEach((field) => {
    const value = formData.get(field);

    if (value === null && mode === "patch") return;

    payload[field] = parseBoolean(value);
  });

  HAT_ARRAY_FIELDS.forEach((field) => {
    const value = formData.get(field);

    if (value === null && mode === "patch") return;

    payload[field] = parseJson(value, []);
  });

  return payload;
};

export const hatFilesFromFormData = (formData) => {
  const mainFiles = {
    sm: formData.get("image_sm"),
    md: formData.get("image_md"),
    lg: formData.get("image_lg"),
  };
  const hasMainImage = Object.values(mainFiles).every(
    (file) => file && file.size > 0,
  );
  const gallerySm = formData.getAll("gallery_sm").filter((file) => file?.size);
  const galleryLg = formData.getAll("gallery_lg").filter((file) => file?.size);
  const galleryIndexes = formData.getAll("gallery_index");
  const galleryExisting = parseJson(formData.get("gallery_existing"), null);
  const gallery = gallerySm
    .map((sm, index) => ({
      sm,
      lg: galleryLg[index],
      index: Number(galleryIndexes[index] ?? index),
    }))
    .filter((item) => item.sm && item.lg)
    .slice(0, MAX_GALLERY_IMAGES);

  return {
    image: hasMainImage ? mainFiles : null,
    gallery,
    galleryExisting,
  };
};

export const getHats = async (supabaseAdmin) => {
  const { data, error } = await supabaseAdmin
    .from(HATS_TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data.map(normalizeHat);
};

export const getHatsForAdmin = async (
  supabaseAdmin,
  { limit = 20, offset = 0 } = {},
) => {
  const safeLimit = Math.max(1, Number(limit) || 20);
  const safeOffset = Math.max(0, Number(offset) || 0);
  const from = safeOffset;
  const to = safeOffset + safeLimit - 1;
  const { data, error, count } = await supabaseAdmin
    .from(HATS_TABLE)
    .select("id,name, slug, count, image_sm:image->>sm,price", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  const hats = data.map((hat) => ({
    id: hat.id,
    name: hat.name,
    price: hat.price,
    image: hat.image_sm ? { sm: hat.image_sm } : null,
    count: hat.count,
    slug: hat.slug,
  }));

  return {
    hats,
    count: count ?? hats.length,
    hasMore: safeOffset + hats.length < (count ?? hats.length),
    nextOffset: safeOffset + hats.length,
  };
};

export const getActiveHats = async (supabaseAdmin, limit = 8) => {
  const { data, error } = await supabaseAdmin
    .from(HATS_TABLE)
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return data.map(normalizeHat);
};

export const getSingleHat = async (supabaseAdmin, id) => {
  if (!id) {
    throw new Error("Hat id is required.");
  }

  const { data, error } = await supabaseAdmin
    .from(HATS_TABLE)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeHat(data);
};

export const getHatBySlug = async (supabaseAdmin, slug) => {
  if (!slug) {
    throw new Error("Hat slug is required.");
  }

  const { data, error } = await supabaseAdmin
    .from(HATS_TABLE)
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeHat(data);
};

export const createHats = async ({ supabaseAdmin, payload, files }) => {
  if (!files?.image) {
    throw new Error("Main hat image is required.");
  }

  await assertSlugIsAvailable({
    supabaseAdmin,
    slug: payload.slug,
  });

  const hatId = crypto.randomUUID();
  const image = await uploadMainImage({
    supabaseAdmin,
    hatId,
    files: files?.image,
  });

  if (!image) {
    throw new Error("Main hat image is required.");
  }

  const gallery = await uploadGallery({
    supabaseAdmin,
    hatId,
    files: files?.gallery,
  });

  const { data, error } = await supabaseAdmin
    .from(HATS_TABLE)
    .insert({
      id: hatId,
      ...payload,
      image,
      gallery: gallery || [],
    })
    .select("*")
    .single();

  if (error) {
    await removeHatStorage(supabaseAdmin, hatId);

    if (isDuplicateSlugError(error)) {
      throw new Error("This hat slug already exists. Choose a unique slug.");
    }

    throw new Error(error.message);
  }

  return normalizeHat(data);
};

export const updateHats = async ({
  supabaseAdmin,
  id,
  payload,
  files,
  mode = "patch",
}) => {
  if (!id) {
    throw new Error("Hat id is required.");
  }

  if (payload.slug) {
    await assertSlugIsAvailable({
      supabaseAdmin,
      slug: payload.slug,
      excludeId: id,
    });
  }

  const nextPayload = { ...payload };
  const image = await uploadMainImage({
    supabaseAdmin,
    hatId: id,
    files: files?.image,
  });
  const gallery = files?.galleryExisting
    ? await updateGalleryFromSlots({
        supabaseAdmin,
        hatId: id,
        existing: files.galleryExisting,
        files: files?.gallery,
      })
    : await uploadGallery({
        supabaseAdmin,
        hatId: id,
        files: files?.gallery,
      });

  if (image) {
    nextPayload.image = image;
  }

  if (gallery) {
    nextPayload.gallery = gallery;
  } else if (mode === "put") {
    nextPayload.gallery = [];
  }

  const { data, error } = await supabaseAdmin
    .from(HATS_TABLE)
    .update(nextPayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    if (isDuplicateSlugError(error)) {
      throw new Error("This hat slug already exists. Choose a unique slug.");
    }

    throw new Error(error.message);
  }

  return normalizeHat(data);
};

export const deleteHats = async (supabaseAdmin, id) => {
  if (!id) {
    throw new Error("Hat id is required.");
  }

  const hat = await getSingleHat(supabaseAdmin, id);

  await removeHatStorage(supabaseAdmin, id);

  const { error } = await supabaseAdmin.from(HATS_TABLE).delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  return hat;
};
