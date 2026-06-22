"use client";

const DEFAULT_IMAGE_QUALITY = 0.82;

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read this image."));
    };
    image.src = objectUrl;
  });

const canvasToBlob = (canvas, quality = DEFAULT_IMAGE_QUALITY) =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not compress this image."));
          return;
        }

        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });

export const createImageVariant = async ({
  file,
  size,
  quality = DEFAULT_IMAGE_QUALITY,
  fileName = "image",
}) => {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const sourceSize = Math.min(image.naturalWidth, image.naturalHeight);
  const sourceX = (image.naturalWidth - sourceSize) / 2;
  const sourceY = (image.naturalHeight - sourceSize) / 2;

  canvas.width = size;
  canvas.height = size;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceSize,
    sourceSize,
    0,
    0,
    size,
    size,
  );

  const blob = await canvasToBlob(canvas, quality);
  return new File([blob], `${fileName}-${size}.webp`, { type: "image/webp" });
};

export const createAvatarImageVariants = async (file) => {
  if (!file?.type?.startsWith("image/")) {
    throw new Error("Upload an image file.");
  }

  const baseName = file.name.replace(/\.[^/.]+$/, "") || "avatar";

  const [sm, md] = await Promise.all([
    createImageVariant({ file, size: 96, quality: 0.78, fileName: baseName }),
    createImageVariant({ file, size: 384, quality: 0.84, fileName: baseName }),
  ]);

  return { sm, md };
};

export const createResizedImageVariant = async ({
  file,
  maxSize,
  quality = DEFAULT_IMAGE_QUALITY,
  fileName = "image",
  suffix = maxSize,
}) => {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const ratio = Math.min(
    1,
    maxSize / image.naturalWidth,
    maxSize / image.naturalHeight,
  );

  canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const blob = await canvasToBlob(canvas, quality);
  return new File([blob], `${fileName}-${suffix}.webp`, { type: "image/webp" });
};

export const createHatImageVariants = async (file) => {
  if (!file?.type?.startsWith("image/")) {
    throw new Error("Upload an image file.");
  }

  const baseName = file.name.replace(/\.[^/.]+$/, "") || "hat";

  const [sm, md, lg] = await Promise.all([
    createResizedImageVariant({
      file,
      maxSize: 360,
      quality: 0.78,
      fileName: baseName,
      suffix: "sm",
    }),
    createResizedImageVariant({
      file,
      maxSize: 900,
      quality: 0.82,
      fileName: baseName,
      suffix: "md",
    }),
    createResizedImageVariant({
      file,
      maxSize: 1600,
      quality: 0.86,
      fileName: baseName,
      suffix: "lg",
    }),
  ]);

  return { sm, md, lg };
};

export const createHatGalleryImageVariants = async (file) => {
  if (!file?.type?.startsWith("image/")) {
    throw new Error("Upload an image file.");
  }

  const baseName = file.name.replace(/\.[^/.]+$/, "") || "hat-gallery";

  const [sm, lg] = await Promise.all([
    createResizedImageVariant({
      file,
      maxSize: 360,
      quality: 0.78,
      fileName: baseName,
      suffix: "sm",
    }),
    createResizedImageVariant({
      file,
      maxSize: 1600,
      quality: 0.86,
      fileName: baseName,
      suffix: "lg",
    }),
  ]);

  return { sm, lg };
};

export const createReviewImageVariants = async (file) => {
  if (!file?.type?.startsWith("image/")) {
    throw new Error("Upload an image file.");
  }

  const baseName = file.name.replace(/\.[^/.]+$/, "") || "hat-feedback";

  const [sm, md] = await Promise.all([
    createResizedImageVariant({
      file,
      maxSize: 160,
      quality: 0.76,
      fileName: baseName,
      suffix: "sm",
    }),
    createResizedImageVariant({
      file,
      maxSize: 900,
      quality: 0.84,
      fileName: baseName,
      suffix: "md",
    }),
  ]);

  return { sm, md };
};
