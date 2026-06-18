import { unstable_noStore as noStore } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/supabaseServer";
import { getCurrentUserProfile } from "../../../lib/services/user/userProfile";
import MyProfile from "./MyProfile";

export const metadata = {
  title: "LA Fidelite | My Profile",
  description: "Manage your La Fidelite profile and contact details.",
};

export default async function MyProfilePage() {
  noStore();

  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const profile = await getCurrentUserProfile(supabase);

  if (!profile) {
    redirect("/login");
  }

  return <MyProfile initialProfile={profile} />;
}
