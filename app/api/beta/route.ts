import { NextResponse } from "next/server";

const MAX_BODY_BYTES = 2048;
const reply = (status: number, error: string) => NextResponse.json({ success: false, error }, { status });

export async function POST(request: Request) {
  const origin = process.env.BETA_ALLOWED_ORIGIN;
  const sheet = process.env.BETA_SHEET_URL;
  const sheetSecret = process.env.BETA_SHEET_SECRET;
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (!origin || !sheet || !sheetSecret || !turnstileSecret) return reply(503, "Signup is temporarily unavailable.");
  let allowed: URL;
  let sheetUrl: URL;
  try {
    allowed = new URL(origin);
    sheetUrl = new URL(sheet);
    if (sheetUrl.protocol !== "https:" || sheetUrl.hostname !== "script.google.com" || !sheetUrl.pathname.startsWith("/macros/s/")) throw new Error();
  } catch { return reply(503, "Signup is temporarily unavailable."); }
  if (request.headers.get("origin") !== allowed.origin) return reply(403, "Request not allowed.");
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply(415, "JSON required.");
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return reply(413, "Request too large.");
  let payload;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply(400, "Invalid request.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); return reply(413, "Request too large."); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    payload = JSON.parse(new TextDecoder().decode(bytes));
  } catch { return reply(400, "Invalid request."); }
  const { email, platform, turnstileToken } = payload ?? {};
  if (typeof email !== "string" || email.length > 254 || !/^[A-Za-z0-9][^\s@]*@[^\s@]+\.[^\s@]+$/.test(email.trim()) || /[\r\n]/.test(email) || !["android", "both"].includes(platform) || typeof turnstileToken !== "string" || !turnstileToken || turnstileToken.length > 2048) return reply(400, "Invalid signup details.");
  try {
    const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: turnstileSecret, response: turnstileToken }),
      signal: AbortSignal.timeout(10000),
    });
    if (!verify.ok) return reply(502, "Verification unavailable.");
    const challenge = await verify.json();
    if (!challenge.success || challenge.hostname !== allowed.hostname || challenge.action !== "beta") return reply(403, "Please complete verification again.");
    const upstream = await fetch(sheetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), platform, secret: sheetSecret }),
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });
    if (!upstream.ok) return reply(502, "Signup could not be saved.");
    const result = await upstream.json();
    if (result.success !== true) return reply(502, "Signup could not be saved.");
    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch { return reply(502, "Signup is temporarily unavailable."); }
}
