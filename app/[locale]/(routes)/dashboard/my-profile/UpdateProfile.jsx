"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import Input from "../../../components/forms/Input";
import UploadImage from "../../../components/forms/UploadImage";

const profileFields = [
  {
    name: "display_name",
    label: "Display name",
    autoComplete: "name",
    wrapperClassName: "",
  },
  {
    name: "first_name",
    label: "First name",
    autoComplete: "given-name",
    wrapperClassName: "",
  },
  {
    name: "last_name",
    label: "Last name",
    autoComplete: "family-name",
    wrapperClassName: "",
  },
  {
    name: "phone_number",
    label: "Phone number",
    autoComplete: "tel",
    wrapperClassName: "",
  },
];

const deliveryFields = [
  {
    name: "country",
    label: "Country",
    autoComplete: "country-name",
    wrapperClassName: "",
  },
  {
    name: "city",
    label: "City",
    autoComplete: "address-level2",
    wrapperClassName: "",
  },
  {
    name: "address",
    label: "Address",
    autoComplete: "street-address",
    wrapperClassName: "",
  },
  {
    name: "location_url",
    label: "Location URL",
    autoComplete: "url",
    wrapperClassName: "",
  },
];

const UpdateProfile = forwardRef(function UpdateProfile(
  { profile, onUpdated, onSubmittingChange },
  ref,
) {
  const formRef = useRef(null);
  const [form, setForm] = useState({
    display_name: profile.display_name || "",
    first_name: profile.first_name || "",
    last_name: profile.last_name || "",
    phone_number: profile.phone_number || "",
    country: profile.country || "",
    city: profile.city || "",
    address: profile.address || "",
    location_url: profile.location_url || "",
  });
  const [avatarFiles, setAvatarFiles] = useState(null);
  const [error, setError] = useState("");

  useImperativeHandle(
    ref,
    () => ({
      submit: () => formRef.current?.requestSubmit(),
    }),
    [],
  );

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    onSubmittingChange?.(true);

    try {
      const body = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        body.append(key, value);
      });

      if (avatarFiles) {
        body.append("avatar_sm", avatarFiles.sm);
        body.append("avatar_md", avatarFiles.md);
      }

      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        body,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update your profile.");
      }

      onUpdated(data.profile);
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      onSubmittingChange?.(false);
    }
  };

  const renderField = ({ name, wrapperClassName = "", ...field }) => {
    return (
      <div key={name} className={wrapperClassName}>
        <Input
          {...field}
          name={name}
          value={form[name]}
          onChange={updateField(name)}
          onLocationError={(locationError) => setError(locationError.message)}
        />
      </div>
    );
  };

  return (
    <form ref={formRef} className="space-y-5" onSubmit={handleSubmit}>
      <UploadImage
        label="Profile image"
        value={profile.avatar_md || profile.avatar_sm}
        onChange={(nextFiles) => setAvatarFiles(nextFiles)}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {profileFields.map(renderField)}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {deliveryFields.map(renderField)}
      </div>

      {error && <p className="text-sm font-semibold text-crimson">{error}</p>}
    </form>
  );
});

UpdateProfile.displayName = "UpdateProfile";

export default UpdateProfile;
