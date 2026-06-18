"use client";

import { useState } from "react";
import { FiSave } from "react-icons/fi";
import Button from "../../../components/buttons/Button";
import Input from "../../../components/forms/Input";
import UploadImage from "../../../components/forms/UploadImage";

const fields = [
  { name: "display_name", label: "Display name", autoComplete: "name" },
  { name: "phone_number", label: "Phone number", autoComplete: "tel" },
  { name: "country", label: "Country", autoComplete: "country-name" },
  { name: "city", label: "City", autoComplete: "address-level2" },
  {
    name: "address",
    label: "Address",
    autoComplete: "street-address",
    wrapperClassName: "sm:col-span-2",
  },
];

export default function UpdateProfile({ profile, onUpdated }) {
  const [form, setForm] = useState({
    display_name: profile.display_name || "",
    phone_number: profile.phone_number || "",
    country: profile.country || "",
    city: profile.city || "",
    address: profile.address || "",
  });
  const [avatarFiles, setAvatarFiles] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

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
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <UploadImage
        label="Profile image"
        value={profile.avatar_md || profile.avatar_sm}
        onChange={(nextFiles) => setAvatarFiles(nextFiles)}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map(({ name, wrapperClassName = "", ...field }) => (
          <div key={name} className={wrapperClassName}>
            <Input {...field} value={form[name]} onChange={updateField(name)} />
          </div>
        ))}
      </div>

      {error && <p className="text-sm font-semibold text-crimson">{error}</p>}

      <div className="flex justify-end">
        <Button
          id="save-profile-button"
          type="submit"
          text="Save profile"
          icon={<FiSave aria-hidden="true" />}
          loading={isSubmitting}
          loadingText="Saving..."
          ariaLabel="Save profile changes"
        />
      </div>
    </form>
  );
}
