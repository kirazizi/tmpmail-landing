import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFound/NotFoundPage";

export const metadata: Metadata = {
  title: "Page not found — Tmp Mail",
};

export default function NotFound() {
  return <NotFoundPage />;
}
