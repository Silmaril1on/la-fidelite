"use client";
import Image from "next/image";
import { useId, useMemo, useState } from "react";
import { FiImage, FiTrash2 } from "react-icons/fi";
import { createAvatarImageVariants } from "../../lib/utils/imageProcessing";

const uploadSizes = {
  sm: {
    box: "h-20 w-20",
    imageSizes: "80px",
    icon: "size-6",
    text: "text-[9px]",
  },
  md: {
    box: "h-40 w-40",
    imageSizes: "120px",
    icon: "size-7",
    text: "text-[10px]",
  },
};

export default function UploadImage({
  id,
  label = "Upload image",
  value,
  onChange,
  onClear,
  onError,
  createVariants = createAvatarImageVariants,
  previewVariant = "md",
  size = "md",
  className = "",
  sizeClassName = "",
  imageClassName = "object-cover",
  sizes,
  emptyText = "UPLOAD IMAGE",
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [preview, setPreview] = useState(value || "");
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedSize = uploadSizes[size] || uploadSizes.md;
  const boxClassName = sizeClassName || selectedSize.box;
  const imageSrc = useMemo(() => preview || value || "", [preview, value]);

  const handleChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setIsProcessing(true);

    try {
      const variants = await createVariants(file);
      const previewFile =
        variants?.[previewVariant] ||
        variants?.md ||
        variants?.lg ||
        variants?.sm ||
        file;
      const nextPreview = URL.createObjectURL(previewFile);
      setPreview(nextPreview);
      onChange?.(variants, nextPreview);
    } catch (error) {
      onError?.(error);
    } finally {
      setIsProcessing(false);
      event.target.value = "";
    }
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs font-light text-cream">{label}</span>
      <label
        htmlFor={inputId}
        className={`group relative flex ${boxClassName} cursor-pointer rounded-md items-center justify-center overflow-hidden border border-chino bg-chino text-chocolate transition-colors hover:border-gold`}
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes={sizes || selectedSize.imageSizes}
            className={imageClassName}
            unoptimized={imageSrc.startsWith("blob:")}
          />
        ) : (
          <span className="flex flex-col items-center justify-center gap-1 text-emperor">
            <FiImage className={selectedSize.icon} aria-hidden="true" />
            <span className={`${selectedSize.text} font-bold uppercase`}>
              {emptyText}
            </span>
          </span>
        )}

        {isProcessing && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-[10px] font-bold uppercase text-white">
            Processing
          </span>
        )}

        {imageSrc && onClear && !isProcessing && (
          <button
            type="button"
            aria-label={`Clear ${label.trim() || "image"}`}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setPreview("");
              onClear();
            }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-black/45 text-crimson opacity-0 backdrop-blur-[1px] transition-opacity duration-200 group-hover:opacity-100"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-cream shadow-xl">
              <FiTrash2 aria-hidden="true" className="size-5" />
            </span>
          </button>
        )}
      </label>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="sr-only"
      />
    </div>
  );
}
