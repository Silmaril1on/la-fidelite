import { revalidatePath, revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../[locale]/lib/supabase/supabaseServer";
import {
  getCurrentUser,
  getUserProfileById,
} from "../../[locale]/lib/services/user/userProfile";
import {
  createHats,
  deleteHats,
  getHatsForAdmin,
  getHats,
  hatFilesFromFormData,
  hatsPayloadFromFormData,
  updateHats,
} from "../../[locale]/lib/services/hats/hats";

const jsonError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

const getRequestAdmin = async () => {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    throw new Error("Unauthorized");
  }

  const profile = await getUserProfileById(supabase, user.id);

  if (!profile?.is_admin) {
    throw new Error("Forbidden");
  }

  return user;
};

const revalidateHatPaths = (hat) => {
  revalidateTag("admin-hats");
  revalidateTag("hat-profile");
  revalidatePath("/admin-dashboard/create-hats");
  revalidatePath("/admin-dashboard/update-hats");

  if (hat?.slug) {
    revalidatePath(`/${hat.slug}`);
  }
};

const getRequestId = async (request) => {
  const { searchParams } = new URL(request.url);
  const queryId = searchParams.get("id");

  if (queryId) return queryId;

  try {
    const body = await request.json();
    return body?.id;
  } catch {
    return null;
  }
};

export async function GET(request) {
  try {
    await getRequestAdmin();

    const { searchParams } = new URL(request.url);

    if (searchParams.get("view") === "admin-list") {
      const result = await getHatsForAdmin(createSupabaseAdminClient(), {
        limit: searchParams.get("limit"),
        offset: searchParams.get("offset"),
      });

      return NextResponse.json(result);
    }

    const hats = await getHats(createSupabaseAdminClient());

    return NextResponse.json({ hats });
  } catch (error) {
    const status =
      error.message === "Unauthorized" ? 401 : error.message === "Forbidden" ? 403 : 400;

    return jsonError(error.message, status);
  }
}

export async function POST(request) {
  try {
    await getRequestAdmin();

    const formData = await request.formData();
    const hat = await createHats({
      supabaseAdmin: createSupabaseAdminClient(),
      payload: hatsPayloadFromFormData(formData, "put"),
      files: hatFilesFromFormData(formData),
    });

    revalidateHatPaths(hat);

    return NextResponse.json({ hat }, { status: 201 });
  } catch (error) {
    const status =
      error.message === "Unauthorized" ? 401 : error.message === "Forbidden" ? 403 : 400;

    return jsonError(error.message, status);
  }
}

export async function PUT(request) {
  try {
    await getRequestAdmin();

    const formData = await request.formData();
    const hat = await updateHats({
      supabaseAdmin: createSupabaseAdminClient(),
      id: formData.get("id"),
      payload: hatsPayloadFromFormData(formData, "put"),
      files: hatFilesFromFormData(formData),
      mode: "put",
    });

    revalidateHatPaths(hat);

    return NextResponse.json({ hat });
  } catch (error) {
    const status =
      error.message === "Unauthorized" ? 401 : error.message === "Forbidden" ? 403 : 400;

    return jsonError(error.message, status);
  }
}

export async function PATCH(request) {
  try {
    await getRequestAdmin();

    const formData = await request.formData();
    const hat = await updateHats({
      supabaseAdmin: createSupabaseAdminClient(),
      id: formData.get("id"),
      payload: hatsPayloadFromFormData(formData, "patch"),
      files: hatFilesFromFormData(formData),
      mode: "patch",
    });

    revalidateHatPaths(hat);

    return NextResponse.json({ hat });
  } catch (error) {
    const status =
      error.message === "Unauthorized" ? 401 : error.message === "Forbidden" ? 403 : 400;

    return jsonError(error.message, status);
  }
}

export async function DELETE(request) {
  try {
    await getRequestAdmin();

    const hat = await deleteHats(
      createSupabaseAdminClient(),
      await getRequestId(request),
    );

    revalidateHatPaths(hat);

    return NextResponse.json({ hat });
  } catch (error) {
    const status =
      error.message === "Unauthorized" ? 401 : error.message === "Forbidden" ? 403 : 400;

    return jsonError(error.message, status);
  }
}
