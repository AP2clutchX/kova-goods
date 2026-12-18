import type { Metadata } from "next";
import { TrackForm } from "@/components/store/Forms";

export const metadata: Metadata = { title: "Track an order" };

export default function TrackPage() {
  return <TrackForm />;
}
