# Tmp Mail — Landing Page

Marketing website for tmpmail.dev, built with Next.js, React and Tailwind CSS. It includes a server-side beta signup route; it is **not a static-only site**.

## Development

Use Node 20.19.6 (`nvm use`), then `npm ci` and `npm run dev`.
Run `npm test`, `npx tsc --noEmit`, and `npm run build` before deployment.
Deploy on a host that supports Next.js server routes. Static export will not support `/api/beta`.

## Beta signup setup (required before enabling signup)

1. Create a Cloudflare Turnstile widget restricted to your production hostname. Add localhost only to a separate development widget.
2. Copy `.env.example` to `.env.local`, and configure the same variables in your hosting provider. `BETA_ALLOWED_ORIGIN` must be the exact public origin (for example `https://tmpmail.dev`). Preview origins require their own configuration.
3. Generate a random server secret, for example `openssl rand -hex 32`. Keep it server-only as `BETA_SHEET_SECRET`.
4. Deploy `docs/beta-sheet.gs` as a **new** Google Apps Script web app. Set `BETA_SHEET_SECRET` and `SPREADSHEET_ID` in its Script Properties. The first sheet stores email, platform, timestamp, in that order. The deployment executes as its owner; keep the spreadsheet itself private.
5. Set `BETA_SHEET_URL` to that new deployment. Set `TURNSTILE_SECRET_KEY` and the public `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Rebuild after setting the public site key.
6. **Disable the old Apps Script deployment.** Its previous URL is already in Git history; moving it into an environment variable does not revoke it. The new script rejects GET requests and POSTs without the shared secret.
7. Add an edge/WAF rate limit for POST `/api/beta` (for example 5 requests per minute per trusted client IP). In-memory limits are not reliable across serverless instances. Turnstile provides bot protection, not a replacement for deployment-level rate limiting.
8. Test one real signup yourself and confirm the row is saved. No live signup is submitted by the automated tests.

Without required server configuration, signup returns 503. Without the public site key, the UI explains signup is unavailable and disables submission. Provider failures do not show a success message.

## Public repository safety

- Never commit `.env.local`, server secrets, subscriber exports or spreadsheet data.
- Only the Turnstile site key is public; never prefix secrets with `NEXT_PUBLIC_`.
- The old endpoint and ngrok archive remain in earlier commits. The archive is a tool binary, not a credential. Publish a clean snapshot if you do not want either in public history; do not rewrite shared history without coordinating.
- `ngrok*.tgz` and `.claude/` are ignored. The existing ngrok archive was backed up outside this repository before removal.
- Keep dependencies patched; run `npm audit` regularly.

## Store links

Replace placeholder mobile store URLs in `lib/site.ts` with published listings when available.
