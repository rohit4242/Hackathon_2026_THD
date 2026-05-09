import { NextRequest, NextResponse } from "next/server";

const MODAL_URL = process.env.MODAL_API_URL;

export async function POST(req: NextRequest) {
  if (!MODAL_URL) {
    return NextResponse.json(
      { detail: "MODAL_API_URL is not configured." },
      { status: 503 }
    );
  }

  const body = await req.json();

  const upstream = await fetch(`${MODAL_URL}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await upstream.json();
  return NextResponse.json(data, { status: upstream.status });
}
