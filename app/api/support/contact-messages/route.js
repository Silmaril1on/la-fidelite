import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/app/[locale]/lib/supabase/supabaseServer";
import {
  contactMessagePayloadFromBody,
  createContactMessage,
} from "@/app/[locale]/lib/services/support/contactMessages";

const jsonError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

const getOptionalUser = async () => {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user || null;
};

export async function POST(request) {
  try {
    const [body, user] = await Promise.all([request.json(), getOptionalUser()]);
    const payload = contactMessagePayloadFromBody({ body, user });
    const message = await createContactMessage({
      supabaseAdmin: createSupabaseAdminClient(),
      payload,
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return jsonError(error.message);
  }
}
