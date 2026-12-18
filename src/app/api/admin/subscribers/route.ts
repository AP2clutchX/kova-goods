import { isAdmin, unauthorized } from "@/lib/auth";
import { listSubscribers } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function csvCell(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  const subscribers = await listSubscribers();
  const lines = ["email,subscribed_at", ...subscribers.map((row) => `${csvCell(row.email)},${csvCell(row.createdAt)}`)];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"kova-subscribers.csv\"",
    },
  });
}
