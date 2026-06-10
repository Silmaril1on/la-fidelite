"use client";

import { useDispatch, useSelector } from "react-redux";
import { Link } from "../../../i18n/navigation";
import { toastStateFromRedux } from "../../lib/features/toastSlice";
import {
  clearUser,
  selectUserProfile,
  selectUserStatus,
} from "../../lib/features/userSlice";
import { logoutUser } from "../../lib/services/user/auth";

const LoginSection = () => {
  const dispatch = useDispatch();
  const profile = useSelector(selectUserProfile);
  const status = useSelector(selectUserStatus);
  const isLoading = status === "idle" || status === "loading";

  const handleLogout = async () => {
    try {
      await logoutUser();
      dispatch(clearUser());
      dispatch(
        toastStateFromRedux({
          type: "success",
          msg: "You have been logged out.",
        }),
      );
    } catch (error) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: error.message,
        }),
      );
    }
  };

  if (profile) {
    return (
      <div className="flex items-center gap-3">
        <p className="text-sm font-bold text-primary-text">
          {profile.display_name || profile.userName || profile.email}
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="bg-secondary-bg px-4 py-2 text-xs font-bold uppercase text-secondary-text transition-colors hover:bg-chocolate"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/login"
        className="bg-secondary-bg px-4 py-2 text-xs font-bold uppercase text-secondary-text transition-colors hover:bg-chocolate"
      >
        {isLoading ? "..." : "Login"}
      </Link>
      <Link
        href="/register"
        className="bg-secondary-bg px-4 py-2 text-xs font-bold uppercase text-secondary-text transition-colors hover:bg-chocolate"
      >
        Register
      </Link>
    </div>
  );
};

export default LoginSection;
