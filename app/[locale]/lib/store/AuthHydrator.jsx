"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { clearUser, setAuthenticatedUser } from "../features/userSlice";
import { supabaseClient } from "../supabase/supabaseClient";
import { getUserProfile } from "../services/user/auth";

const profileFromSession = (session) => {
  const user = session?.user;

  if (!user) return null;

  const displayName =
    user.user_metadata?.display_name ||
    user.user_metadata?.userName ||
    user.email?.split("@")[0] ||
    "User";

  return {
    id: user.id,
    display_name: displayName,
    userName: displayName,
    email: user.email,
  };
};

export default function AuthHydrator() {
  const dispatch = useDispatch();

  useEffect(() => {
    let isMounted = true;

    const syncSession = async (session) => {
      if (!isMounted) return;

      if (!session?.user) {
        dispatch(clearUser());
        return;
      }

      const fallbackProfile = profileFromSession(session);
      let profile = fallbackProfile;

      try {
        profile = (await getUserProfile(session.user.id)) || fallbackProfile;
      } catch {
        profile = fallbackProfile;
      }

      if (isMounted) {
        dispatch(setAuthenticatedUser({ profile, session }));
      }
    };

    supabaseClient.auth.getSession().then(({ data }) => {
      syncSession(data.session);
    });

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      syncSession(session);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [dispatch]);

  return null;
}
