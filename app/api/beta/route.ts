import { NextResponse } from "next/server";

const SHEET_URL =
  "https://script.google.com/macros/s/AKfycbzuGjgeG4FiuqHehWmsJ1xi7eADQbGuhrQja6CkseXO2sMJk1PkpDdOX0j5l-Y_YZpy/exec";

export async function POST(request: Request) {
  try {
    const { email, platform } = await request.json();
    const url = new URL(SHEET_URL);
    url.searchParams.set("email", email ?? "");
    url.searchParams.set("platform", platform ?? "");
    await fetch(url.toString(), { redirect: "follow" });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
