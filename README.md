# Tmp Mail — Landing Page

Marketing landing page for [tmpmail.dev](https://tmpmail.dev) and the Tmp Mail mobile app.

Built with the same stack as the web app: **Next.js 16 + Tailwind CSS v4 + lucide-react**, fully static (no server code), dark theme matching the app's zinc/indigo design.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build

```bash
npm run build    # static output, deploy anywhere (Vercel, Netlify, ...)
```

## Before launch

- Replace the placeholder store links in [lib/site.ts](lib/site.ts) (`playStore`, `appStore`) with the real listing URLs once the mobile app is published.
- Scroll animations are dependency-free (IntersectionObserver + rAF) and respect `prefers-reduced-motion`. The building blocks live in [components/motion.tsx](components/motion.tsx) (`<Reveal>` and `<Parallax>`).
