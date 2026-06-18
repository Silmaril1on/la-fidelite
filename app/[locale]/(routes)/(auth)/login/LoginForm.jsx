"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useRouter } from "../../../../i18n/navigation";
import AuthWrapper from "../AuthWrapper";
import { toastStateFromRedux } from "../../../lib/features/toastSlice";
import {
  setAuthenticatedUser,
  setUserLoading,
} from "../../../lib/features/userSlice";
import { loginUser, signInWithGoogle } from "../../../lib/services/user/auth";

const LoginForm = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleGoogleClick = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      dispatch(toastStateFromRedux({ type: "error", msg: error.message }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    dispatch(setUserLoading());

    try {
      const authState = await loginUser(form);

      dispatch(setAuthenticatedUser(authState));
      dispatch(
        toastStateFromRedux({
          type: "success",
          msg: `Welcome back, ${
            authState.profile?.display_name ||
            authState.profile?.userName ||
            "friend"
          }.`,
        }),
      );
      router.push("/");
    } catch (error) {
      dispatch(toastStateFromRedux({ type: "error", msg: error.message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const fields = [
    {
      name: "email",
      id: "login-email",
      label: "Email address",
      type: "email",
      autoComplete: "email",
      placeholder: "you@example.com",
      required: true,
    },
    {
      name: "password",
      id: "login-password",
      label: "Password",
      type: showPassword ? "text" : "password",
      autoComplete: "current-password",
      placeholder: "Enter your password",
      required: true,
      icon: showPassword ? <FiEyeOff /> : <FiEye />,
      iconLabel: showPassword ? "Hide password" : "Show password",
      onIconClick: () => setShowPassword((current) => !current),
    },
  ];

  return (
    <AuthWrapper
      title="Login"
      fields={fields}
      form={form}
      isSubmitting={isSubmitting}
      submitLabel="Login"
      submittingLabel="Logging in..."
      footerText="Dont have an account?"
      footerHref="/register"
      footerLabel="Sign-up here"
      onFieldChange={updateField}
      onSubmit={handleSubmit}
      onGoogleClick={handleGoogleClick}
    />
  );
};

export default LoginForm;
