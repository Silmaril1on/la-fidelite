const CONTACT_MESSAGES_TABLE = "contact_messages";
const VALID_MESSAGE_TYPES = new Set(["contact", "feedback"]);

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const contactMessagePayloadFromBody = ({ body, user }) => {
  const type = String(body.type || "").trim();
  const email = user?.email || String(body.email || "").trim();
  const title = String(body.title || "").trim();
  const content = String(body.content || "").trim();
  const rating = body.rating ? Number(body.rating) : null;

  if (!VALID_MESSAGE_TYPES.has(type)) {
    throw new Error("Choose a valid message type.");
  }

  if (!email || !isEmail(email)) {
    throw new Error("Enter a valid email address.");
  }

  if (!title) {
    throw new Error("Title is required.");
  }

  if (title.length > 200) {
    throw new Error("Title must be 200 characters or less.");
  }

  if (!content) {
    throw new Error("Message is required.");
  }

  if (
    type === "feedback" &&
    (!Number.isInteger(rating) || rating < 1 || rating > 5)
  ) {
    throw new Error("Choose a rating from 1 to 5.");
  }

  return {
    user_id: user?.id || null,
    email,
    title,
    content,
    type,
    rating: type === "feedback" ? rating : null,
    metadata: {},
    updated_at: new Date().toISOString(),
  };
};

export const createContactMessage = async ({ supabaseAdmin, payload }) => {
  const { data, error } = await supabaseAdmin
    .from(CONTACT_MESSAGES_TABLE)
    .insert(payload)
    .select("id,type,status,created_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
