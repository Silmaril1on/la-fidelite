"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { clearUser, setAuthenticatedUser } from "../features/userSlice";
import { supabaseClient } from "../supabase/supabaseClient";
import { ensureSessionProfile } from "../services/user/auth";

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

      const authState = await ensureSessionProfile(session);

      if (isMounted) {
        dispatch(setAuthenticatedUser(authState));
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
