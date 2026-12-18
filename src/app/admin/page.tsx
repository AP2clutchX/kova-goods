import type { Metadata } from "next";
import { headers } from "next/headers";
import { AdminApp } from "@/components/admin/AdminApp";
import { publicOriginFromHeaders } from "@/lib/origin";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const origin = publicOriginFromHeaders(await headers());
  return <AdminApp origin={origin} />;
}
