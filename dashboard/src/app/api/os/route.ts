import { NextResponse, connection } from "next/server";
import { applyOsMutation, loadFullOsState } from "@/lib/os-store";

export async function GET() {
  // Cache Components: wait for a real request so the live file state is never prerendered.
  await connection();
  try {
    return NextResponse.json(loadFullOsState());
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to load OS state" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await applyOsMutation(String(body.action || ""), body.payload || {});
    return NextResponse.json({ ...result, state: loadFullOsState() });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || "Action failed" }, { status: 400 });
  }
}
