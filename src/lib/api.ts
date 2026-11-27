import { basicHeader } from "@/lib/auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { ...(basicHeader() ? { Authorization: basicHeader() } : {}), "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new Error("Cannot reach the API. Make sure the backend is running on port 8080.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? body?.message ?? body?.error ?? `API request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  list: <T>(resource: string) => request<T[]>(`/${resource}`),
  get: <T>(resource: string, id: string) => request<T>(`/${resource}/${encodeURIComponent(id)}`),
  create: <T>(resource: string, value: unknown) =>
    request<T>(`/${resource}`, { method: "POST", body: JSON.stringify(value) }),
  update: <T>(resource: string, id: string, value: unknown) =>
    request<T>(`/${resource}/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(value) }),
  remove: (resource: string, id: string) =>
    request<void>(`/${resource}/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
