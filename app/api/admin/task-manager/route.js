import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../[locale]/lib/supabase/supabaseServer";
import {
  getCurrentUser,
  getUserProfileById,
} from "../../../[locale]/lib/services/user/userProfile";

const TASKS_TABLE = "task_manager_tasks";
const STATUSES = ["tasks", "progress", "completed"];
const PRIORITIES = ["low", "medium", "priority"];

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

const getStatusCode = (error) =>
  error.message === "Unauthorized" ? 401 : error.message === "Forbidden" ? 403 : 400;

const normalizeSubtasks = (value) => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      const title = String(item?.title || "").trim();

      if (!title) return null;

      return {
        id: String(item?.id || crypto.randomUUID()),
        title,
        done: Boolean(item?.done),
      };
    })
    .filter(Boolean);
};

const normalizeTaskPayload = (payload, mode = "create") => {
  const nextPayload = {};

  if (mode === "create" || payload.title !== undefined) {
    const title = String(payload.title || "").trim();

    if (!title) {
      throw new Error("Task title is required.");
    }

    nextPayload.title = title;
  }

  if (payload.description !== undefined) {
    nextPayload.description = String(payload.description || "").trim() || null;
  }

  if (payload.priority !== undefined) {
    const priority = String(payload.priority || "medium");

    if (!PRIORITIES.includes(priority)) {
      throw new Error("Invalid task priority.");
    }

    nextPayload.priority = priority;
  }

  if (payload.status !== undefined) {
    const status = String(payload.status || "tasks");

    if (!STATUSES.includes(status)) {
      throw new Error("Invalid task status.");
    }

    nextPayload.status = status;
    nextPayload.completed_at =
      status === "completed" ? new Date().toISOString() : null;
  }

  if (payload.subtasks !== undefined) {
    nextPayload.subtasks = normalizeSubtasks(payload.subtasks);
  }

  return nextPayload;
};

const getNextOrderIndex = async (supabaseAdmin, status = "tasks") => {
  const { data, error } = await supabaseAdmin
    .from(TASKS_TABLE)
    .select("order_index")
    .eq("status", status)
    .order("order_index", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return Number(data?.order_index || 0) + 1;
};

export async function GET() {
  try {
    await getRequestAdmin();

    const { data, error } = await createSupabaseAdminClient()
      .from(TASKS_TABLE)
      .select("*")
      .order("status", { ascending: true })
      .order("order_index", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ tasks: data || [] });
  } catch (error) {
    return jsonError(error.message, getStatusCode(error));
  }
}

export async function POST(request) {
  try {
    const user = await getRequestAdmin();
    const body = await request.json();
    const supabaseAdmin = createSupabaseAdminClient();
    const status = STATUSES.includes(body?.status) ? body.status : "tasks";
    const payload = {
      ...normalizeTaskPayload({ ...body, status }, "create"),
      created_by: user.id,
      order_index: await getNextOrderIndex(supabaseAdmin, status),
    };

    const { data, error } = await supabaseAdmin
      .from(TASKS_TABLE)
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ task: data }, { status: 201 });
  } catch (error) {
    return jsonError(error.message, getStatusCode(error));
  }
}

export async function PATCH(request) {
  try {
    await getRequestAdmin();

    const body = await request.json();
    const taskId = body?.taskId || body?.id;

    if (!taskId) {
      throw new Error("Task id is required.");
    }

    const payload = normalizeTaskPayload(body, "patch");

    if (!Object.keys(payload).length) {
      throw new Error("No task changes provided.");
    }

    const { data, error } = await createSupabaseAdminClient()
      .from(TASKS_TABLE)
      .update(payload)
      .eq("id", taskId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ task: data });
  } catch (error) {
    return jsonError(error.message, getStatusCode(error));
  }
}

export async function DELETE(request) {
  try {
    await getRequestAdmin();

    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");

    if (!taskId) {
      throw new Error("Task id is required.");
    }

    const { data, error } = await createSupabaseAdminClient()
      .from(TASKS_TABLE)
      .delete()
      .eq("id", taskId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ task: data });
  } catch (error) {
    return jsonError(error.message, getStatusCode(error));
  }
}
