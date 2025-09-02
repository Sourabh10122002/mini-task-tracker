"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const STATUS = ["all", "active", "completed"];

function useQueryState() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const status = (params.get("status") || "all").toLowerCase();
  const q = params.get("q") || "";

  function set(next) {
    const url = new URL(window.location.href);
    Object.entries(next).forEach(([k, v]) => {
      if (v === null || v === undefined || v === "") url.searchParams.delete(k);
      else url.searchParams.set(k, v);
    });
    router.replace(url.pathname + "?" + url.searchParams.toString());
  }

  return { status, q, set };
}

export default function Page() {
  const { status, q, set } = useQueryState();
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const titleRef = useRef(null);
  const descRef = useRef(null);

  async function refresh() {
    setError("");
    try {
      const res = await fetch(`/api/tasks?status=${encodeURIComponent(status)}&q=${encodeURIComponent(q)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load tasks");
      setTasks(data.tasks);
    } catch (e) {
      setError(e.message);
      setTasks([]);
    }
  }

  useEffect(() => { refresh(); }, [status, q]);

  async function onCreate(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const title = titleRef.current?.value.trim() || "";
    const description = descRef.current?.value.trim() || "";

    if (!title) {
      setError("Please enter a title.");
      titleRef.current?.focus();
      return;
    }
    if (title.length > 100) {
      setError("Title should be 100 characters or less.");
      titleRef.current?.focus();
      return;
    }

    const optimistic = {
      id: "temp-" + Math.random().toString(36).slice(2),
      title,
      description,
      done: false,
      createdAt: new Date().toISOString()
    };
    setTasks(prev => [optimistic, ...(prev || [])]);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add task");
      setTasks(prev => prev.map(t => t.id === optimistic.id ? data.task : t));
      setNotice("Task added.");
      (e.target).reset();
      titleRef.current?.focus();
    } catch (e) {
      setError(e.message);
      setTasks(prev => prev.filter(t => t.id !== optimistic.id));
    }
  }

  async function toggle(id, done) {
    setError("");
    setNotice("");
    const prev = tasks;
    setTasks(t => t.map(x => x.id === id ? { ...x, done } : x));
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update task");
      setNotice(done ? "Marked as completed." : "Marked as active.");
    } catch (e) {
      setError(e.message);
      setTasks(prev);
    }
  }

  async function remove(id) {
    setError(""); setNotice("");
    const prior = tasks;
    setTasks(t => t.filter(x => x.id !== id));
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete task");
      setNotice("Task deleted.");
    } catch (e) {
      setError(e.message);
      setTasks(prior);
    }
  }

  const emptyMessage = useMemo(() => {
    if (q) return "No tasks match your search.";
    if (status === "active") return "No active tasks. Nice!";
    if (status === "completed") return "No completed tasks yet.";
    return "No tasks yet. Add your first task above.";
  }, [status, q]);

  return (
    <div className="card">
      <h1>Mini Task Tracker</h1>

      <form onSubmit={onCreate} aria-labelledby="create-heading">
        <h2 id="create-heading" className="helper">Create Task</h2>
        <div className="row">
          <div style={{ flex: 2, minWidth: 220 }}>
            <label htmlFor="title">Title <span className="helper">(required)</span></label>
            <input id="title" ref={titleRef} type="text" placeholder="e.g., Prepare sprint plan" aria-required="true" />
          </div>
          <div style={{ flex: 3, minWidth: 260 }}>
            <label htmlFor="description">Description <span className="helper">(optional)</span></label>
            <input id="description" ref={descRef} type="text" placeholder="Add a short note (optional)" />
          </div>
          <div style={{ alignSelf: "end" }}>
            <button className="primary" type="submit" aria-label="Add task (Enter)">
              Add Task <small className="kbd">Enter</small>
            </button>
          </div>
        </div>
      </form>

      <div className="notice" role="region" aria-live="polite" aria-atomic="true" style={{ display: error || notice ? "block" : "none" }}>
        {error ? <div className="error" style={{ padding: 10, borderRadius: 10 }}>{error}</div> : notice}
      </div>

      <div className="toolbar" style={{ marginTop: 16 }}>
        <div>
          <label htmlFor="search">Search</label>
          <input
            id="search"
            type="text"
            placeholder="Search title or description..."
            defaultValue={q}
            onChange={(e) => set({ q: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => set({ status: e.target.value })}>
            {STATUS.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="reset" style={{ visibility: "hidden" }}>Reset</label>
          <button id="reset" className="ghost" onClick={() => set({ q: "", status: "all" })} type="button">Reset filters</button>
        </div>
      </div>

      <section style={{ marginTop: 16 }} aria-labelledby="list-heading">
        <h2 id="list-heading" className="helper">Tasks</h2>
        {tasks === null ? (
          <div className="empty">Loading…</div>
        ) : tasks.length === 0 ? (
          <div className="empty">{emptyMessage}</div>
        ) : (
          <div role="list" aria-label="Task list">
            {tasks.map(task => (
              <article key={task.id} className="task" role="listitem">
                <div>
                  <input
                    id={`done-${task.id}`}
                    type="checkbox"
                    checked={!!task.done}
                    onChange={(e) => toggle(task.id, e.target.checked)}
                    aria-label={task.done ? "Mark as active" : "Mark as completed"}
                  />
                </div>
                <div>
                  <h3>
                    {task.title}{" "}
                    <span className={`status-pill ${task.done ? "status-done" : "status-active"}`}>
                      {task.done ? "Completed" : "Active"}
                    </span>
                  </h3>
                  {task.description ? <div>{task.description}</div> : null}
                  <div className="meta">Created {new Date(task.createdAt).toLocaleString()}</div>
                </div>
                <div className="controls">
                  <button onClick={() => toggle(task.id, !task.done)} aria-label={task.done ? "Mark as active" : "Mark as completed"}>
                    {task.done ? "Undo" : "Done"}
                  </button>
                  <button onClick={() => remove(task.id)} aria-label="Delete task">Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
