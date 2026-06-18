import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../[locale]/lib/supabase/supabaseServer";
import {
  clearUserAvatar,
  getCurrentUser,
  getUserProfileById,
  profilePayloadFromFormData,
  updateUserProfile,
} from "../../../[locale]/lib/services/user/userProfile";

const jsonError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

const getRequestUser = async () => {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    throw new Error("Unauthorized");
  }

  return { user, supabase };
};

const revalidateProfilePaths = () => {
  revalidatePath("/dashboard/my-profile");
  revalidatePath("/dashboard");
};

export async function GET() {
  try {
    const { user, supabase } = await getRequestUser();
    const profile = await getUserProfileById(supabase, user.id);

    return NextResponse.json({ profile });
  } catch (error) {
    return jsonError(error.message, error.message === "Unauthorized" ? 401 : 400);
  }
}

export async function PATCH(request) {
  try {
    const { user } = await getRequestUser();
    const formData = await request.formData();
    const profile = await updateUserProfile({
      supabaseAdmin: createSupabaseAdminClient(),
      userId: user.id,
      payload: profilePayloadFromFormData(formData, "patch"),
      avatarFiles: {
        sm: formData.get("avatar_sm"),
        md: formData.get("avatar_md"),
      },
    });

    revalidateProfilePaths();

    return NextResponse.json({ profile });
  } catch (error) {
    return jsonError(error.message, error.message === "Unauthorized" ? 401 : 400);
  }
}

export async function PUT(request) {
  try {
    const { user } = await getRequestUser();
    const formData = await request.formData();
    const profile = await updateUserProfile({
      supabaseAdmin: createSupabaseAdminClient(),
      userId: user.id,
      payload: profilePayloadFromFormData(formData, "put"),
      avatarFiles: {
        sm: formData.get("avatar_sm"),
        md: formData.get("avatar_md"),
      },
    });

    revalidateProfilePaths();

    return NextResponse.json({ profile });
  } catch (error) {
    return jsonError(error.message, error.message === "Unauthorized" ? 401 : 400);
  }
}

export async function DELETE() {
  try {
    const { user } = await getRequestUser();
    const profile = await clearUserAvatar({
      supabaseAdmin: createSupabaseAdminClient(),
      userId: user.id,
    });

    revalidateProfilePaths();

    return NextResponse.json({ profile });
  } catch (error) {
    return jsonError(error.message, error.message === "Unauthorized" ? 401 : 400);
  }
}
