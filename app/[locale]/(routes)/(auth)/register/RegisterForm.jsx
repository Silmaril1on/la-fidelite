"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useRouter } from "../../../../i18n/navigation";
import AuthWrapper from "../AuthWrapper";
import PasswordStrength from "../../../components/forms/PasswordStrength";
import { toastStateFromRedux } from "../../../lib/features/toastSlice";
import {
  setAuthenticatedUser,
  setUserLoading,
} from "../../../lib/features/userSlice";
import { registerUser, signInWithGoogle } from "../../../lib/services/user/auth";

const RegisterForm = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [form, setForm] = useState({
    userName: "",
    email: "",
    password: "",
    repeatPassword: "",
  });
  const [visibility, setVisibility] = useState({
    password: false,
    repeatPassword: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const showPasswordStrength = form.password.length > 0;

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const toggleVisibility = (field) => {
    setVisibility((current) => ({ ...current, [field]: !current[field] }));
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

    if (form.password !== form.repeatPassword) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: "Passwords do not match.",
        }),
      );
      return;
    }

    setIsSubmitting(true);
    dispatch(setUserLoading());

    try {
      const authState = await registerUser(form);

      if (authState.session) {
        dispatch(setAuthenticatedUser(authState));
        dispatch(
          toastStateFromRedux({
            type: "success",
            msg: `Welcome, ${
              authState.profile?.display_name ||
              authState.profile?.userName ||
              "friend"
            }.`,
          }),
        );
        router.push("/");
        return;
      }

      dispatch(
        toastStateFromRedux({
          type: "success",
          msg: "Account created. Check your email to confirm your account.",
        }),
      );
      router.push("/login");
    } catch (error) {
      dispatch(toastStateFromRedux({ type: "error", msg: error.message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const fields = [
    {
      name: "userName",
      id: "register-userName",
      label: "Username",
      autoComplete: "username",
      placeholder: "Your display name",
      required: true,
      wrapperClassName: "sm:col-span-1",
    },
    {
      name: "email",
      id: "register-email",
      label: "Email address",
      type: "email",
      autoComplete: "email",
      placeholder: "you@example.com",
      required: true,
      wrapperClassName: "sm:col-span-1",
    },
    {
      name: "password",
      id: "register-password",
      label: "Password",
      type: visibility.password ? "text" : "password",
      autoComplete: "new-password",
      placeholder: "Create a password",
      required: true,
      icon: visibility.password ? <FiEyeOff /> : <FiEye />,
      iconLabel: visibility.password ? "Hide password" : "Show password",
      onIconClick: () => toggleVisibility("password"),
      wrapperClassName: "sm:col-span-1",
      after: (
        <AnimatePresence initial={false}>
          {showPasswordStrength && (
            <motion.div
              className="mt-3 overflow-hidden"
              initial={{ opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <PasswordStrength password={form.password} />
            </motion.div>
          )}
        </AnimatePresence>
      ),
    },
    {
      name: "repeatPassword",
      id: "register-repeat-password",
      label: "Repeat password",
      type: visibility.repeatPassword ? "text" : "password",
      autoComplete: "new-password",
      placeholder: "Repeat your password",
      required: true,
      icon: visibility.repeatPassword ? <FiEyeOff /> : <FiEye />,
      iconLabel: visibility.repeatPassword
        ? "Hide repeat password"
        : "Show repeat password",
      onIconClick: () => toggleVisibility("repeatPassword"),
      wrapperClassName: "sm:col-span-1",
    },
  ];

  return (
    <AuthWrapper
      title="Register"
      fields={fields}
      form={form}
      isSubmitting={isSubmitting}
      submitLabel="Register"
      submittingLabel="Creating account..."
      footerText="Already have an account?"
      footerHref="/login"
      footerLabel="Login"
      onFieldChange={updateField}
      onSubmit={handleSubmit}
      onGoogleClick={handleGoogleClick}
    />
  );
};

export default RegisterForm;
