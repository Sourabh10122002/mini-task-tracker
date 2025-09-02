import { NextResponse } from "next/server";
import { store, uid } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const status = (searchParams.get("status") || "all").toLowerCase();
  const q = (searchParams.get("q") || "").toLowerCase();

  let tasks = store.tasks;
  if (status === "active") tasks = tasks.filter(t => !t.done);
  if (status === "completed") tasks = tasks.filter(t => t.done);

  if (q) {
    tasks = tasks.filter(t => 
      t.title.toLowerCase().includes(q) || 
      (t.description || "").toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ tasks });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const title = (body.title || "").trim();
    const description = (body.description || "").trim();

    if (!title) {
      return NextResponse.json({ error: "Title is required." }, { status: 400 });
    }
    if (title.length > 100) {
      return NextResponse.json({ error: "Title should be 100 characters or less." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const task = { id: uid(), title, description, done: false, createdAt: now };
    store.tasks.unshift(task);
    return NextResponse.json({ task }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
}
