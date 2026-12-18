import { addMessage } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function field(value: unknown, label: string, max: number) {
  if (typeof value !== "string" || !value.trim()) return `${label} is required.`;
  if (value.trim().length > max) return `${label} is too long.`;
  return "";
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const error =
    field(body.name, "Name", 120) ||
    field(body.email, "Email", 180) ||
    field(body.subject, "Subject", 160) ||
    field(body.message, "Message", 5000);
  if (error) return Response.json({ error }, { status: 400 });
  const email = String(body.email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Enter a valid email." }, { status: 400 });
  }
  const message = await addMessage({
    name: String(body.name).trim(),
    email,
    subject: String(body.subject).trim(),
    body: String(body.message).trim(),
  });
  return Response.json({ ok: true, id: message.id });
}
