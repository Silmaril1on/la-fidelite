"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import Button from "../../../components/buttons/Button";
import SwitchButton from "../../../components/buttons/SwitchButton";
import Input from "../../../components/forms/Input";
import TextArea from "../../../components/forms/TextArea";
import UploadImage from "../../../components/forms/UploadImage";
import {
  createHatGalleryImageVariants,
  createHatImageVariants,
} from "../../../lib/utils/imageProcessing";
import SuccessHatModal from "./SuccessHatModal";
import SectionContainer from "@/app/[locale]/components/containers/SectionContainer";
import { toastStateFromRedux } from "@/app/[locale]/lib/features/toastSlice";
import { useRouter } from "../../../../i18n/navigation";

const initialFlags = {
  sale: false,
  best_selling: false,
  is_active: false,
  new_collection: false,
};

const formConfig = [
  {
    id: "identity",
    layout: "grid gap-4 md:grid-cols-2",
    fields: [
      {
        name: "name",
        label: "Name",
        placeholder: "Classic La Fidelite bucket hat",
        note: "Customer-facing hat title.",
        required: true,
      },
      {
        name: "slug",
        label: "Slug",
        placeholder: "classic-la-fidelite-bucket-hat",
        note: "URL-safe identifier, lowercase with hyphens.",
        required: true,
      },
    ],
  },
  {
    id: "description",
    layout: "grid grid-cols-2 gap-3",
    fields: [
      {
        name: "description",
        label: "Description",
        component: "textarea",
        placeholder: "Describe materials, fit, finish, and collection story.",
        note: "Shown on the product detail page.",
        rows: 5,
      },
    ],
  },
  {
    id: "pricing",
    layout: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
    fields: [
      {
        name: "price",
        label: "Price",
        // type: "number",
        placeholder: "120",
        note: "Base selling price before discounts.",
        step: "0.01",
        required: true,
      },
      {
        name: "count",
        label: "Count",
        // type: "number",
        placeholder: "30",
        note: "Available inventory count.",
        step: "1",
      },
      {
        name: "edition",
        label: "Edition",
        // type: "number",
        placeholder: "1",
        note: "Drop or edition number.",
        step: "1",
      },
      {
        name: "sale_perc",
        label: "Sale percentage",
        // type: "number",
        placeholder: "15",
        note: "Discount percent, without the percent sign.",
        step: "0.01",
      },
    ],
  },
];

const identityGroup = formConfig.find((group) => group.id === "identity");
const descriptionGroup = formConfig.find((group) => group.id === "description");
const pricingGroup = formConfig.find((group) => group.id === "pricing");

const repeatableConfig = [
  {
    name: "category",
    label: "Category",
    type: "text",
    placeholder: "Bucket hats",
    note: "Add each product category separately.",
    defaultValue: "",
  },
  {
    name: "quality",
    label: "Quality",
    type: "text",
    placeholder: "100% cotton",
    note: "Add material or quality badges.",
    defaultValue: "",
  },
  {
    name: "color",
    label: "Color",
    type: "color",
    note: "Choose one color per input.",
    defaultValue: "#201405",
  },
  {
    name: "details",
    label: "Details",
    type: "text",
    placeholder: "Adjustable strap",
    note: "Add product detail bullets.",
    defaultValue: "",
  },
];

const flagLabels = {
  sale: "For sale",
  best_selling: "Best selling",
  is_active: "Is active",
  new_collection: "New collection",
};

const getInitialRepeatables = () =>
  repeatableConfig.reduce(
    (acc, item) => ({
      ...acc,
      [item.name]: [item.defaultValue],
    }),
    {},
  );

const getInitialValues = (hat = null) => ({
  name: hat?.name || "",
  slug: hat?.slug || "",
  description: hat?.description || "",
  price: hat?.price ?? "",
  count: hat?.count ?? "",
  edition: hat?.edition ?? "",
  sale_perc: hat?.sale_perc || "",
});

const getRepeatablesFromHat = (hat) =>
  repeatableConfig.reduce(
    (acc, item) => ({
      ...acc,
      [item.name]:
        Array.isArray(hat?.[item.name]) && hat[item.name].length
          ? hat[item.name]
          : [item.defaultValue],
    }),
    {},
  );

const getFlagsFromHat = (hat) =>
  Object.keys(initialFlags).reduce(
    (acc, key) => ({
      ...acc,
      [key]: Boolean(hat?.[key]),
    }),
    {},
  );

const normalizeList = (items, type) =>
  items
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .map((item) => (type === "color" ? item.toUpperCase() : item));

const FieldRenderer = ({ field, values, onChange }) => {
  const sharedProps = {
    name: field.name,
    label: field.label,
    note: field.note,
    placeholder: field.placeholder,
    required: field.required,
    value: values[field.name] ?? "",
    onChange: (event) => onChange(field.name, event.target.value),
  };

  if (field.component === "textarea") {
    return <TextArea {...sharedProps} rows={field.rows} />;
  }

  return (
    <Input
      {...sharedProps}
      type={field.type || "text"}
      min={field.type === "number" ? "0" : undefined}
      step={field.step}
    />
  );
};

const RepeatableFieldGroup = ({
  config,
  values,
  onChange,
  onAdd,
  onRemove,
}) => (
  <div className="flex min-w-0 flex-col gap-2">
    <span className="text-sm font-light text-cream">{config.label}</span>
    {config.note && (
      <p className="text-xs leading-5 text-cream/80">{config.note}</p>
    )}
    <div className="flex flex-col gap-2">
      {values.map((value, index) => (
        <Input
          key={`${config.name}-${index}`}
          type={config.type}
          value={value}
          placeholder={config.placeholder}
          onChange={(event) => onChange(index, event.target.value)}
          aria-label={`${config.label} ${index + 1}`}
          inputClassName={config.type === "color" ? "h-12" : ""}
          actionIcon={
            values.length === 1 || index === values.length - 1 ? (
              <FiPlus aria-hidden="true" />
            ) : (
              <FiTrash2 aria-hidden="true" />
            )
          }
          actionLabel={
            values.length === 1 || index === values.length - 1
              ? `Add ${config.label}`
              : `Remove ${config.label}`
          }
          actionVariant={
            values.length === 1 || index === values.length - 1
              ? "default"
              : "danger"
          }
          onActionClick={() =>
            values.length === 1 || index === values.length - 1
              ? onAdd()
              : onRemove(index)
          }
        />
      ))}
    </div>
    {config.type === "color" && (
      <div className="flex flex-wrap gap-2">
        {normalizeList(values, "color").map((color, index) => (
          <span
            key={`${color}-${index}`}
            className="inline-flex items-center gap-2 border border-chino bg-cream px-2 py-1 text-xs font-bold text-chocolate"
          >
            <span
              aria-hidden="true"
              className="size-4 border border-chino"
              style={{ backgroundColor: color }}
            />
            {color}
          </span>
        ))}
      </div>
    )}
  </div>
);

const SkeletonBlock = ({ className = "" }) => (
  <div
    className={`animate-pulse rounded-sm bg-gradient-to-r from-chino/35 via-cream/20 to-chino/55 shadow-[0_0_24px_rgba(255,185,64,0.08)] ${className}`}
  />
);

const ImageLoadingSkeleton = () => (
  <SectionContainer
    title="Hat Images"
    subTitle="Primary hat image & gallery images"
    className="rounded-md bg-primary-bg"
    innerLayout="mt-2 grid grid-cols-2 gap-2"
  >
    <SkeletonBlock className="h-72" />
    <div className="grid grid-cols-3 content-end gap-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <SkeletonBlock key={index} className="aspect-square" />
      ))}
    </div>
  </SectionContainer>
);

const EmptyLoadingSkeleton = () => (
  <SectionContainer
    className="rounded-md bg-primary-bg"
    innerLayout="h-full min-h-72 grid gap-3"
  >
    <SkeletonBlock className="h-8 w-2/3" />
    <SkeletonBlock className="h-32" />
    <SkeletonBlock className="h-10 w-1/2" />
  </SectionContainer>
);

const InfoLoadingSkeleton = ({ title, subTitle }) => (
  <SectionContainer
    title={title}
    subTitle={subTitle}
    className="flex flex-col rounded-md bg-primary-bg"
    innerLayout="mt-2 space-y-5"
  >
    <div className="grid gap-4 md:grid-cols-2">
      <SkeletonBlock className="h-16" />
      <SkeletonBlock className="h-16" />
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <SkeletonBlock className="h-36" />
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-16" />
        ))}
      </div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <SkeletonBlock key={index} className="h-12" />
      ))}
    </div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <SkeletonBlock key={index} className="h-28" />
      ))}
    </div>
  </SectionContainer>
);

export default function CreateHats() {
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editHatId = searchParams.get("hatId");
  const isEditMode = Boolean(editHatId);
  const [values, setValues] = useState(getInitialValues);
  const [mainImage, setMainImage] = useState(null);
  const [mainImageValue, setMainImageValue] = useState("");
  const [gallery, setGallery] = useState(Array(6).fill(null));
  const [galleryExisting, setGalleryExisting] = useState(Array(6).fill(null));
  const [galleryResetKeys, setGalleryResetKeys] = useState(Array(6).fill(0));
  const [repeatables, setRepeatables] = useState(getInitialRepeatables);
  const [flags, setFlags] = useState(initialFlags);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingHat, setIsLoadingHat] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState("");
  const [createdHat, setCreatedHat] = useState(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadHatForEdit = async () => {
      if (!editHatId) {
        setValues(getInitialValues());
        setMainImage(null);
        setMainImageValue("");
        setGallery(Array(6).fill(null));
        setGalleryExisting(Array(6).fill(null));
        setGalleryResetKeys(Array(6).fill(0));
        setRepeatables(getInitialRepeatables());
        setFlags(initialFlags);
        setError("");
        setResetKey((current) => current + 1);
        return;
      }

      setIsLoadingHat(true);
      setError("");

      try {
        const response = await fetch(`/api/hats/single-hat?id=${editHatId}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load this hat.");
        }

        if (!isMounted) return;

        const hat = result.hat;
        setValues(getInitialValues(hat));
        setRepeatables(getRepeatablesFromHat(hat));
        setFlags(getFlagsFromHat(hat));
        setMainImage(null);
        setMainImageValue(hat.image?.sm || "");
        setGallery(Array(6).fill(null));
        setGalleryExisting(
          Array(6)
            .fill(null)
            .map((_, index) => hat.gallery?.[index] || null),
        );
        setGalleryResetKeys(Array(6).fill(0));
        setResetKey((current) => current + 1);
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message);
        }
      } finally {
        if (isMounted) {
          setIsLoadingHat(false);
        }
      }
    };

    loadHatForEdit();

    return () => {
      isMounted = false;
    };
  }, [editHatId]);

  const updateValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
  };

  const updateRepeatable = (name, index, value) => {
    setRepeatables((current) => ({
      ...current,
      [name]: current[name].map((item, itemIndex) =>
        itemIndex === index ? value : item,
      ),
    }));
  };

  const addRepeatable = (config) => {
    setRepeatables((current) => ({
      ...current,
      [config.name]: [...current[config.name], config.defaultValue],
    }));
  };

  const removeRepeatable = (name, index) => {
    setRepeatables((current) => ({
      ...current,
      [name]: current[name].filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const updateGallery = (index, variants) => {
    setGallery((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? variants : item)),
    );
    setGalleryExisting((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? null : item)),
    );
  };

  const clearGallerySlot = (index) => {
    setGallery((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? null : item)),
    );
    setGalleryExisting((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? null : item)),
    );
    setGalleryResetKeys((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? item + 1 : item)),
    );
  };

  const clearMainImage = () => {
    setMainImage(null);
    setMainImageValue("");
    setResetKey((current) => current + 1);
  };

  const handleUploadError = (uploadError) => {
    setError(uploadError.message);
  };

  const resetFormState = () => {
    setValues(getInitialValues());
    setMainImage(null);
    setMainImageValue("");
    setGallery(Array(6).fill(null));
    setGalleryExisting(Array(6).fill(null));
    setGalleryResetKeys(Array(6).fill(0));
    setRepeatables(getInitialRepeatables());
    setFlags(initialFlags);
    setResetKey((current) => current + 1);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    if (!isEditMode && !mainImage) {
      setIsSubmitting(false);
      setError("Main hat image is required.");
      return;
    }

    const formData = new FormData();

    if (isEditMode) {
      formData.set("id", editHatId);
    }

    Object.entries(values).forEach(([key, value]) => {
      formData.set(key, String(value ?? ""));
    });

    repeatableConfig.forEach((config) => {
      formData.set(
        config.name,
        JSON.stringify(normalizeList(repeatables[config.name], config.type)),
      );
    });

    Object.entries(flags).forEach(([key, value]) => {
      formData.set(key, String(value));
    });

    if (mainImage) {
      formData.set("image_sm", mainImage.sm);
      formData.set("image_md", mainImage.md);
      formData.set("image_lg", mainImage.lg);
    }

    gallery.forEach((item, index) => {
      if (!item) return;

      if (isEditMode) {
        formData.append("gallery_index", String(index));
      }

      formData.append("gallery_sm", item.sm);
      formData.append("gallery_lg", item.lg);
    });

    if (isEditMode) {
      formData.set("gallery_existing", JSON.stringify(galleryExisting));
    }

    try {
      const response = await fetch("/api/hats", {
        method: isEditMode ? "PATCH" : "POST",
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ||
            (isEditMode
              ? "Could not update this hat."
              : "Could not create this hat."),
        );
      }

      if (isEditMode) {
        dispatch(
          toastStateFromRedux({
            type: "success",
            msg: "Hat is updated successfully.",
          }),
        );
        router.push("/admin-dashboard/view-hats");
      } else {
        resetFormState();
        setCreatedHat(result.hat);
        setIsSuccessModalOpen(true);
      }
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditMode && isLoadingHat) {
    return (
      <form className="flex flex-col gap-3">
        <div className="flex gap-3">
          <ImageLoadingSkeleton />
          <EmptyLoadingSkeleton />
        </div>
        <InfoLoadingSkeleton
          title="Update Hat Information"
          subTitle="Update existing hat information by fields"
        />
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex gap-3">
        <SectionContainer
          title="Hat Images"
          subTitle="Primary hat image & gallery images"
          className="bg-primary-bg rounded-md"
          innerLayout="grid grid-cols-2 gap-2 mt-2"
        >
          <div className="flex flex-col justify-between">
            <UploadImage
              key={`main-${resetKey}`}
              label=" "
              value={mainImageValue}
              onChange={(variants) => setMainImage(variants)}
              onClear={isEditMode || mainImage ? clearMainImage : undefined}
              onError={handleUploadError}
              createVariants={createHatImageVariants}
              previewVariant="md"
              size="md"
            />
          </div>
          <div className="flex flex-wrap gap-x-1 items-end justify-end h-full">
            {gallery.map((item, index) => (
              <div
                key={`gallery-wrap-${index}`}
                className="flex flex-col gap-1"
              >
                <UploadImage
                  key={`gallery-${index}-${resetKey}-${galleryResetKeys[index]}`}
                  label={` `}
                  value={galleryExisting[index]?.sm || ""}
                  onChange={(variants) => updateGallery(index, variants)}
                  onClear={() => clearGallerySlot(index)}
                  onError={handleUploadError}
                  createVariants={createHatGalleryImageVariants}
                  previewVariant="sm"
                  size="sm"
                />
              </div>
            ))}
          </div>
        </SectionContainer>
        <SectionContainer
          className="rounded-md bg-primary-bg"
          innerLayout="h-full flex"
        ></SectionContainer>
      </div>
      <SectionContainer
        title={isEditMode ? "Update Hat Information" : "Basic Hat Information"}
        subTitle={
          isEditMode
            ? "Update existing hat information by fields"
            : "Update basic hat information by fields"
        }
        className="flex flex-col bg-primary-bg rounded-md"
        innerLayout="mt-2"
      >
        {identityGroup && (
          <div className={identityGroup.layout}>
            {identityGroup.fields.map((field) => (
              <FieldRenderer
                key={field.name}
                field={field}
                values={values}
                onChange={updateValue}
              />
            ))}
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          {descriptionGroup && (
            <div>
              {descriptionGroup.fields.map((field) => (
                <FieldRenderer
                  key={field.name}
                  field={field}
                  values={values}
                  onChange={updateValue}
                />
              ))}
            </div>
          )}

          {pricingGroup && (
            <div className="grid content-start gap-4 sm:grid-cols-2">
              {pricingGroup.fields.map((field) => (
                <FieldRenderer
                  key={field.name}
                  field={field}
                  values={values}
                  onChange={updateValue}
                />
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(flagLabels).map(([key, label]) => (
            <div
              key={key}
              className="flex h-12 items-center justify-between px-1"
            >
              <span className="text-sm font-bold uppercase text-cream">
                {label}
              </span>
              <SwitchButton
                checked={flags[key]}
                onChange={(checked) =>
                  setFlags((current) => ({ ...current, [key]: checked }))
                }
              />
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {repeatableConfig.map((config) => (
            <RepeatableFieldGroup
              key={config.name}
              config={config}
              values={repeatables[config.name]}
              onChange={(index, value) =>
                updateRepeatable(config.name, index, value)
              }
              onAdd={() => addRepeatable(config)}
              onRemove={(index) => removeRepeatable(config.name, index)}
            />
          ))}
        </div>
        <div className="flex justify-end">
          <Button
            type="submit"
            text={isEditMode ? "Save changes" : "Create hat"}
            loading={isSubmitting}
            loadingText={isEditMode ? "Saving" : "Creating"}
          />
        </div>
      </SectionContainer>
      {error && <p className="text-sm font-bold text-crimson">{error}</p>}
      <SuccessHatModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        hat={createdHat}
      />
    </form>
  );
}
