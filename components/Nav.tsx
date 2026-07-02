import Image from "next/image";
import { site } from "@/lib/site";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#apps", label: "Get the app" },
];

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1.5 pl-3 backdrop-blur-xl shadow-lg shadow-black/20">
        <a href="#top" className="flex items-center gap-2 pr-2">
          <Image
            src="/logo-white.png"
            alt="Tmp Mail logo"
            width={26}
            height={26}
          />
        </a>
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="hidden sm:block rounded-full px-4 py-2 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            {link.label}
          </a>
        ))}
        <a
          href={site.webApp}
          className="ml-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:bg-violet-100"
        >
          Open App
        </a>
      </nav>
    </header>
  );
}
