"use client";

import Image from "next/image";
import { useState } from "react";
import { useDispatch } from "react-redux";
import useSWR from "swr";
import { FiEdit3, FiMapPin, FiMail, FiPhone, FiUser } from "react-icons/fi";
import Button from "../../../components/buttons/Button";
import ModalContainer from "../../../components/containers/ModalContainer";
import { CountryFlags } from "../../../components/elements/CountryFlags";
import { setUserProfile } from "../../../lib/features/userSlice";
import UpdateProfile from "./UpdateProfile";

const fetcher = async (url) => {
  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Could not load your profile.");
  }

  return data;
};

const detailItems = (profile) => [
  {
    icon: <FiPhone />,
    label: "Phone",
    value: profile.phone_number,
  },
  {
    icon: <FiMapPin />,
    label: "Location",
    value:
      profile.country || profile.city ? (
        <CountryFlags
          data={{ country: profile.country, city: profile.city }}
          title
          className="text-chocolate"
        />
      ) : null,
  },
  {
    icon: <FiUser />,
    label: "Address",
    value: profile.address,
  },
];

export default function MyProfile({ initialProfile }) {
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const { data, mutate, isLoading } = useSWR("/api/user/profile", fetcher, {
    fallbackData: { profile: initialProfile },
    revalidateOnFocus: false,
  });
  const profile = data?.profile || initialProfile;
  const avatarUrl = profile.avatar_md || profile.avatar_sm || null;

  const handleUpdated = (nextProfile) => {
    mutate({ profile: nextProfile }, false);
    dispatch(setUserProfile(nextProfile));
    setIsEditing(false);
  };

  return (
    <>
      <section className="h-full">
        <div className="grid w-full h-full gap-3 lg:grid-cols-[360px_1fr]">
          <aside className="bg-white p-6 shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="relative flex size-32 items-center justify-center overflow-hidden bg-primary-bg text-primary-text">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={`${profile.display_name || "User"} profile image`}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                ) : (
                  <FiUser className="size-12" aria-hidden="true" />
                )}
              </div>
              <p className="mt-5 text-xs font-bold uppercase text-emperor">
                My profile
              </p>
              <h1 className="mt-1 text-3xl font-bold text-chocolate">
                {profile.display_name || "Your profile"}
              </h1>
              <p className="mt-2 text-sm text-emperor">{profile.email}</p>
              <Button
                id="edit-profile-button"
                text="Edit profile"
                icon={<FiEdit3 aria-hidden="true" />}
                onClick={() => setIsEditing(true)}
                ariaLabel="Edit your profile"
                className="mt-6"
              />
            </div>
          </aside>

          <div className="grid gap-3">
            <section className="bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase text-emperor">
                    Account details
                  </p>
                  <h2 className="text-2xl font-bold text-chocolate">
                    Personal information
                  </h2>
                </div>
                {isLoading && (
                  <span className="text-xs font-bold uppercase text-emperor">
                    Syncing
                  </span>
                )}
              </div>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                {detailItems(profile).map((item) => (
                  <div key={item.label} className="border border-chino p-4">
                    <dt className="flex items-center gap-2 text-xs font-bold uppercase text-emperor">
                      {item.icon}
                      {item.label}
                    </dt>
                    <dd className="mt-2 min-h-6 text-sm font-semibold text-chocolate">
                      {item.value || "Not added yet"}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="bg-primary-bg p-6 text-primary-text shadow-xl">
              <p className="text-xs font-bold uppercase text-primary-text/70">
                Profile health
              </p>
              <h2 className="mt-1 text-2xl font-bold">
                Keep your delivery details current
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-primary-text/80">
                Your phone, city, and address help keep future orders and
                account support clean.
              </p>
            </section>
          </div>
        </div>
      </section>

      <ModalContainer
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit profile"
        maxWidth="max-w-3xl"
      >
        <UpdateProfile profile={profile} onUpdated={handleUpdated} />
      </ModalContainer>
    </>
  );
}
