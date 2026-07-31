import type { Metadata } from "next";
import { Inter } from "next/font/google";
import NotFoundPage from "@/components/NotFound/NotFoundPage";

// Load Inter only on the 404 page, not on the main landing page.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Page not found — Tmp Mail",
};

export default function NotFound() {
  return (
    <div className={inter.variable}>
      <NotFoundPage />
    </div>
  );
}
