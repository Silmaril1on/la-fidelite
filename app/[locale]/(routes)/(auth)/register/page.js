"use client";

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
import { registerUser } from "../../../lib/services/user/auth";

const RegisterPage = () => {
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

  const handleGoogleClick = () => {
    dispatch(
      toastStateFromRedux({
        type: "error",
        msg: "Google authentication is not configured yet.",
      }),
    );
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
      note: "This name is saved as your public display name.",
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
      after: showPasswordStrength ? (
        <div className="mt-3">
          <PasswordStrength password={form.password} />
        </div>
      ) : null,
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

export default RegisterPage;
