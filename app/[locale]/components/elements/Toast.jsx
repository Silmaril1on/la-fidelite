"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiCheckCircle, FiXCircle } from "react-icons/fi";
import { clearToast, selectToast } from "../../lib/features/toastSlice";
import Motion from "../motions/Motion";

const toastStyles = {
  success: {
    wrapper: "border-green bg-green text-chocolate",
    icon: <FiCheckCircle className="size-5" />,
  },
  error: {
    wrapper: "border-crimson bg-crimson text-white",
    icon: <FiXCircle className="size-5" />,
  },
};

export default function Toast() {
  const dispatch = useDispatch();
  const toast = useSelector(selectToast);

  useEffect(() => {
    if (!toast) return;

    const timeoutId = window.setTimeout(() => {
      dispatch(clearToast());
    }, toast.duration);

    return () => window.clearTimeout(timeoutId);
  }, [dispatch, toast]);

  if (!toast) return null;

  const styles = toastStyles[toast.type] ?? toastStyles.success;

  return (
    <Motion
      key={toast.id}
      animation="bottom"
      role="status"
      aria-live="polite"
      className={`fixed bottom-10 right-10 z-100 flex max-w-sm items-start gap-3 border px-5 py-4 text-sm font-semibold shadow-2xl ${styles.wrapper}`}
    >
      <span className="mt-0.5 shrink-0">{styles.icon}</span>
      <p className="leading-6">{toast.msg}</p>
    </Motion>
  );
}
