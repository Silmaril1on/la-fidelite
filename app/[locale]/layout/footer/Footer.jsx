"use client";

import { useState } from "react";
import { FaFacebookF, FaInstagram, FaStar } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import ModalContainer from "@/app/[locale]/components/containers/ModalContainer";
import UserRegion from "@/app/[locale]/components/elements/UserRegion";
import Input from "@/app/[locale]/components/forms/Input";
import TextArea from "@/app/[locale]/components/forms/TextArea";
import { toastStateFromRedux } from "@/app/[locale]/lib/features/toastSlice";
import {
  selectUserProfile,
  selectUserStatus,
} from "@/app/[locale]/lib/features/userSlice";
import { Link } from "../../../i18n/navigation";

const legalLinks = [
  { href: "/support/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/support/privacy-policy", label: "Privacy Policy" },
  { href: "/support/cookies", label: "Cookies" },
];

const routeSupportLinks = [
  { href: "/support/about", label: "About Us" },
  { href: "/support/faq", label: "FAQ" },
];

const socialLinks = [
  { href: "#", label: "Facebook", icon: <FaFacebookF aria-hidden="true" /> },
  { href: "#", label: "Instagram", icon: <FaInstagram aria-hidden="true" /> },
];

const emptyForm = {
  email: "",
  title: "",
  content: "",
  rating: 0,
};

const modalTitles = {
  contact: "Contact us",
  feedback: "Send feedback",
};

const RatingInput = ({ value, onChange, disabled = false }) => (
  <div>
    <span className="text-sm font-light text-cream">Rating</span>
    <div className="mt-2 flex gap-2">
      {[1, 2, 3, 4, 5].map((rating) => (
        <button
          key={rating}
          type="button"
          onClick={() => onChange(rating)}
          disabled={disabled}
          className={`text-2xl text-gold transition hover:scale-110 disabled:pointer-events-none disabled:opacity-60 ${
            rating <= value ? "opacity-100" : "opacity-35"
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

export default function Footer() {
  const dispatch = useDispatch();
  const profile = useSelector(selectUserProfile);
  const userStatus = useSelector(selectUserStatus);
  const isAuthenticated =
    userStatus === "authenticated" && Boolean(profile?.id);
  const [modalType, setModalType] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const closeModal = () => {
    if (isSubmitting) return;

    setModalType(null);
    setForm(emptyForm);
  };

  const openModal = (type) => {
    setForm(emptyForm);
    setModalType(type);
  };

  const updateField = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const submitMessage = async () => {
    if (!modalType) return;

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/support/contact-messages", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: modalType,
          email: isAuthenticated ? undefined : form.email,
          title: form.title,
          content: form.content,
          rating: modalType === "feedback" ? form.rating : undefined,
        }),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.error || "Unable to send message.");
      }

      dispatch(
        toastStateFromRedux({
          type: "success",
          msg:
            modalType === "feedback"
              ? "Feedback sent. Thank you."
              : "Message sent. We will get back to you.",
        }),
      );
      setModalType(null);
      setForm(emptyForm);
    } catch (error) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: error.message,
        }),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-gold/20 bg-chocolate text-cream">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-10 md:grid-cols-[1.1fr_0.7fr_0.8fr]">
        <div>
          <p className="secondary text-2xl leading-none text-gold">
            La Fidelite
          </p>
          <p className="mt-4 max-w-sm text-sm leading-6 text-chino">
            Character-rich hats, crafted details, and a calmer way to discover
            your next piece.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <UserRegion className="rounded-sm border border-gold/20 bg-black/20 px-2 py-1 text-gold" />
            <div className="flex items-center gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  aria-label={link.label}
                  className="flex size-9 items-center justify-center rounded-sm border border-gold/25 text-gold transition-colors hover:bg-gold hover:text-chocolate"
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-black uppercase text-gold">Legal</h2>
          <div className="mt-4 grid gap-2 text-sm font-semibold">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="w-fit text-chino transition-colors hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-black uppercase text-gold">Support</h2>
          <div className="mt-4 grid gap-2 text-sm font-semibold">
            <button
              type="button"
              onClick={() => openModal("contact")}
              className="w-fit text-left text-chino transition-colors hover:text-gold"
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => openModal("feedback")}
              className="w-fit text-left text-chino transition-colors hover:text-gold"
            >
              Send Feedback
            </button>
            {routeSupportLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="w-fit text-chino transition-colors hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-gold/10 px-5 py-4 text-center text-xs font-semibold text-chino">
        &copy; {new Date().getFullYear()} La Fidelite. All rights reserved.
      </div>

      <ModalContainer
        isOpen={Boolean(modalType)}
        onClose={closeModal}
        title={modalType ? modalTitles[modalType] : ""}
        maxWidth="max-w-xl"
        onSubmit={submitMessage}
        submitText="Send"
        loading={isSubmitting}
      >
        <div className="space-y-4">
          {!isAuthenticated && (
            <Input
              label="Email"
              type="email"
              value={form.email}
              disabled={isSubmitting}
              onChange={updateField("email")}
              placeholder="you@example.com"
            />
          )}

          <Input
            label="Title"
            value={form.title}
            maxLength={200}
            disabled={isSubmitting}
            onChange={updateField("title")}
            placeholder="How can we help?"
          />

          {modalType === "feedback" && (
            <RatingInput
              value={form.rating}
              onChange={(rating) =>
                setForm((current) => ({ ...current, rating }))
              }
              disabled={isSubmitting}
            />
          )}

          <TextArea
            label="Message"
            value={form.content}
            disabled={isSubmitting}
            onChange={updateField("content")}
            rows={5}
            placeholder={
              modalType === "feedback"
                ? "Tell us what felt good or what we can improve."
                : "Write your message here."
            }
          />
        </div>
      </ModalContainer>
    </footer>
  );
}
