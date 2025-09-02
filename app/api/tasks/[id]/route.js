import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

function findIndex(id) {
  return store.tasks.findIndex(t => t.id === id);
}

export async function PATCH(_request, { params }) {
  const { id } = params;
  const idx = findIndex(id);
  if (idx === -1) return NextResponse.json({ error: "Task not found." }, { status: 404 });

  let body;
  try {
    body = await _request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body.title !== "undefined") {
    const title = String(body.title).trim();
    if (!title) return NextResponse.json({ error: "Title cannot be empty." }, { status: 400 });
    if (title.length > 100) return NextResponse.json({ error: "Title should be 100 characters or less." }, { status: 400 });
    store.tasks[idx].title = title;
  }

  if (typeof body.description !== "undefined") {
    store.tasks[idx].description = String(body.description || "").trim();
  }

  if (typeof body.done !== "undefined") {
    store.tasks[idx].done = Boolean(body.done);
  }

  return NextResponse.json({ task: store.tasks[idx] });
}

export async function DELETE(_request, { params }) {
  const { id } = params;
  const idx = findIndex(id);
  if (idx === -1) return NextResponse.json({ error: "Task not found." }, { status: 404 });
  const [removed] = store.tasks.splice(idx, 1);
  return NextResponse.json({ task: removed });
}
