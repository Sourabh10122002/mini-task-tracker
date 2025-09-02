# Mini Task Tracker (Next.js + Node API)

A small, end-to-end feature demonstrating a task tracker built with Next.js App Router and API routes.  
No database: data is stored in-memory for the duration of the server session.

## Quick Start

```bash
# 1) Install
npm install

# 2) Run dev server
npm run dev

# App will be at http://localhost:3000
```

## Core Features

- Create tasks (title required, description optional).
- List tasks with created date/time and status.
- Filter by **All / Active / Completed**.
- Search across **title** and **description** (case-insensitive).
- Toggle done/undone.
- Delete tasks.
- Validation on server and mirrored on client.
- State preserved via URL query params (`status`, `q`).

## API

- `GET /api/tasks?status=all|active|completed&q=term` → `{ tasks: Task[] }`
- `POST /api/tasks` body: `{ title: string, description?: string }` → `201 { task }`
- `PATCH /api/tasks/:id` partial body: `{ title?, description?, done? }` → `{ task }`
- `DELETE /api/tasks/:id` → `{ task }`

**Task model**:  
```ts
type Task = {
  id: string;
  title: string;
  description?: string;
  done: boolean;
  createdAt: string; // ISO date-time
};
```

**Status codes**:  
- `201` create success  
- `200` success for GET/PATCH/DELETE  
- `400` validation or bad JSON  
- `404` not found  

## Accessibility

- Proper form labels and focus outlines.  
- Keyboard: press **Enter** to submit the create form, tab to buttons/checkboxes.

## Trade-offs / Shortcuts

- In-memory store in `lib/store.js` (resets on server restart).  
- Minimal CSS in `app/globals.css` instead of a full design system.  
- No pagination or virtualization (unnecessary for small lists).

## Next Improvements

- Persist to a local JSON file (Node fs) as a stretch goal.  
- Add editable title/description in the UI.  
- Add basic API tests (e.g., with Vitest or Jest) for one route.  
- Snackbar/toast system and transitions.  
- Add E2E tests (Playwright) for core flows.

---

Built on 2025-09-02 11:47:44.
