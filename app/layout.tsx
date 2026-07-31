import type { Metadata } from "next";
import { Playfair_Display, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://tmpmail.dev"),
  title: "Tmp Mail — Disposable email, gone in an hour",
  description:
    "Instant temporary email addresses. No signup, no tracking, auto-deleted after 1 hour. Available on the web, Android and iOS.",
  icons: { icon: "/LogoTmpmail.png", apple: "/LogoTmpmail.png" },
  openGraph: {
    title: "Tmp Mail — Disposable email, gone in an hour",
    description:
      "Instant temporary email addresses. No signup, no tracking, auto-deleted after 1 hour.",
    url: "https://tmpmail.dev",
    siteName: "Tmp Mail",
    images: ["/LogoTmpmail.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tmp Mail — Disposable email, gone in an hour",
    description: "Instant temporary email addresses. No signup, no tracking, auto-deleted after 1 hour.",
    images: ["/LogoTmpmail.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${playfair.variable} bg-zinc-950 text-zinc-100 antialiased overflow-x-hidden`}
      >
        {children}
      </body>
    </html>
  );
}
