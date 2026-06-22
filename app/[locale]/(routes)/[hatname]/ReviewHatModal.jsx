"use client";

import { useState } from "react";
import { FaStar } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import ModalContainer from "@/app/[locale]/components/containers/ModalContainer";
import Input from "@/app/[locale]/components/forms/Input";
import TextArea from "@/app/[locale]/components/forms/TextArea";
import UploadImage from "@/app/[locale]/components/forms/UploadImage";
import { toastStateFromRedux } from "@/app/[locale]/lib/features/toastSlice";
import {
  selectUserProfile,
  selectUserStatus,
} from "@/app/[locale]/lib/features/userSlice";
import { createHatReview } from "@/app/[locale]/lib/services/hats/hatReviews";
import { createReviewImageVariants } from "@/app/[locale]/lib/utils/imageProcessing";

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const MAX_REVIEW_IMAGES = 4;

const RatingInput = ({ value, onChange, disabled = false }) => {
  const [hoverRating, setHoverRating] = useState(0);
  const activeRating = hoverRating || value;

  return (
    <div>
      <span className="text-xs font-light text-cream">Rating</span>
      <div className="mt-3 flex gap-2" onMouseLeave={() => setHoverRating(0)}>
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => onChange(rating)}
            onMouseEnter={() => setHoverRating(rating)}
            disabled={disabled}
            className={`text-2xl text-gold transition hover:scale-110 disabled:pointer-events-none disabled:opacity-60 ${
              rating <= activeRating ? "brightness-100" : "brightness-80"
            }`}
            aria-label={`${rating} star rating`}
            aria-pressed={rating === value}
          >
            <FaStar aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default function ReviewHatModal({ hatId, isOpen, onClose, onSaved }) {
  const dispatch = useDispatch();
  const profile = useSelector(selectUserProfile);
  const userStatus = useSelector(selectUserStatus);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [images, setImages] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const isAuthenticated =
    userStatus === "authenticated" && Boolean(profile?.id);
  const imageSlots = Array.from({
    length: Math.min(images.length + 1, MAX_REVIEW_IMAGES),
  });

  const resetForm = () => {
    setTitle("");
    setContent("");
    setImages([]);
    setRating(0);
  };

  const handleClose = () => {
    resetForm();
    onClose?.();
  };

  const handleImageChange = (index, variants, preview) => {
    setImages((current) => {
      const nextImages = [...current];
      nextImages[index] = { ...variants, preview };

      return nextImages.filter(Boolean).slice(0, MAX_REVIEW_IMAGES);
    });
  };

  const handleImageClear = (index) => {
    setImages((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: "Please sign in to review this hat.",
        }),
      );
      return;
    }

    if (!rating) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: "Please choose a rating.",
        }),
      );
      return;
    }

    setIsSaving(true);

    try {
      await createHatReview({
        hatId,
        title,
        content,
        rating,
        images,
      });
      dispatch(
        toastStateFromRedux({
          type: "success",
          msg: "Review saved.",
        }),
      );
      resetForm();
      onSaved?.();
      onClose?.();
    } catch (error) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: getErrorMessage(error),
        }),
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={handleClose}
      title="Review hat"
      maxWidth="max-w-xl"
      onSubmit={handleSubmit}
      submitText="Save review"
      loading={isSaving}
    >
      <div className="space-y-5">
        <div className="grid gap-3">
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-xs font-light text-cream">
                Upload Product Images
              </span>
              <span className="text-xs font-bold text-cream/70">
                {images.length}/{MAX_REVIEW_IMAGES}
              </span>
            </div>
            <div className="flex gap-3">
              {imageSlots.map((_, index) => (
                <UploadImage
                  key={`review-image-${index}`}
                  id={`review-image-${index}`}
                  label={`Image ${index + 1}`}
                  value={images[index]?.preview}
                  createVariants={createReviewImageVariants}
                  previewVariant="sm"
                  size="sm"
                  emptyText="Upload"
                  onChange={(variants, preview) =>
                    handleImageChange(index, variants, preview)
                  }
                  onClear={() => handleImageClear(index)}
                  onError={(error) =>
                    dispatch(
                      toastStateFromRedux({
                        type: "error",
                        msg: getErrorMessage(error),
                      }),
                    )
                  }
                />
              ))}
            </div>
          </div>
          <RatingInput
            value={rating}
            onChange={setRating}
            disabled={isSaving}
          />
        </div>

        <Input
          label="Title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Short review title"
        />

        <TextArea
          label="Review"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={5}
          placeholder="Tell us how the hat feels, fits, and looks."
        />
      </div>
    </ModalContainer>
  );
}
