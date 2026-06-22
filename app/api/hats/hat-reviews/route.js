import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../[locale]/lib/supabase/supabaseServer";
import { getCurrentUser } from "../../../[locale]/lib/services/user/userProfile";
import {
  getHatReviewSummary,
  reviewFilesFromFormData,
  reviewPayloadFromFormData,
  upsertHatReview,
} from "../../../[locale]/lib/services/hats/hatReviews";

const jsonError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

const getStatus = (error) => {
  if (error.message === "Unauthorized") return 401;
  if (error.message === "You have already reviewed this hat.") return 409;

  return 400;
};

const getAuthenticatedUser = async () => {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
};

const revalidateReviews = (hatId) => {
  revalidateTag("hat-reviews");
  revalidateTag("hat-profile");

  if (hatId) {
    revalidatePath(`/api/hats/hat-reviews?hatId=${hatId}`);
  }
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const hatId = searchParams.get("hatId");
    const summary = await getHatReviewSummary({
      supabaseAdmin: createSupabaseAdminClient(),
      hatId,
    });

    return NextResponse.json(summary, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    const formData = await request.formData();
    const payload = reviewPayloadFromFormData(formData);
    const review = await upsertHatReview({
      supabaseAdmin: createSupabaseAdminClient(),
      payload,
      userId: user.id,
      files: reviewFilesFromFormData(formData),
    });

    revalidateReviews(payload.hat_id);

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}
