// Base URL for the backend API.
// In dev, Vite's proxy (see vite.config.js) forwards "/api" to the backend on :5000.
// In production, Nginx does the same job (see the deployment guide) — the frontend
// code itself never needs to know the backend's real address.
const BASE_URL = "/api/tasks";

async function handleResponse(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export async function getTasks() {
  const res = await fetch(BASE_URL);
  return handleResponse(res);
}

export async function createTask(task) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task)
  });
  return handleResponse(res);
}

export async function updateTask(id, updates) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates)
  });
  return handleResponse(res);
}

export async function deleteTask(id) {
  const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
  return handleResponse(res);
}
