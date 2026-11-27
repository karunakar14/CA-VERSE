export type AppRole = "Super Admin" | "CA Partner" | "Accountant" | "Auditor" | "Staff" | "Client Portal";
export type AuthUser = { email: string; name: string; role: AppRole; clientId?: string | null };
export type OtpChallenge = { challengeId: string; email: string; expiresInSeconds: number };
const CREDENTIALS_KEY = "caverse.credentials";
const USER_KEY = "caverse.user";
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

export function getCredentials() {
  return sessionStorage.getItem(CREDENTIALS_KEY);
}
export function setCredentials(value: string) {
  sessionStorage.setItem(CREDENTIALS_KEY, value);
}
export function clearCredentials() {
  sessionStorage.removeItem(CREDENTIALS_KEY);
  sessionStorage.removeItem(USER_KEY);
}
export function rememberUser(user: AuthUser) { sessionStorage.setItem(USER_KEY, JSON.stringify(user)); }
export function signedInUser(): AuthUser | null {
  try { return JSON.parse(sessionStorage.getItem(USER_KEY) ?? "null") as AuthUser | null; }
  catch { return null; }
}
export function canMutate(resource: string) {
  const role = signedInUser()?.role;
  if (role === "Super Admin") return true;
  if (role === "CA Partner") return resource !== "users";
  if (role === "Accountant") return ["clients", "quotations", "invoices", "payments", "bank-accounts", "compliance", "tasks", "documents"].includes(resource);
  if (role === "Staff") return ["compliance", "tasks", "documents"].includes(resource);
  return false;
}
export function basicHeader() {
  const credentials = getCredentials();
  return credentials ? `Basic ${credentials}` : undefined;
}

async function post<T>(path: string, payload: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Cannot reach the API. Make sure the backend is running.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.detail ?? data?.message ?? "Request failed");
  return data as T;
}

export function beginLogin(email: string, password: string) {
  return post<OtpChallenge>("/auth/login", { email, password });
}
export async function verifyLogin(email: string, password: string, challengeId: string, code: string) {
  const user = await post<AuthUser>("/auth/login/verify", { challengeId, code });
  setCredentials(btoa(`${email.trim()}:${password}`));
  rememberUser(user);
  return user;
}
export function resendLoginCode(challengeId: string) {
  return post<OtpChallenge>("/auth/login/resend", { challengeId });
}
export function requestPasswordResetCode(email: string) {
  return post<{ message: string }>("/auth/forgot-password", { email });
}
export function resetPassword(email: string, code: string, newPassword: string) {
  return post<void>("/auth/reset-password", { email, code, newPassword });
}

export async function currentUser(): Promise<AuthUser> {
  const credentials = getCredentials();
  if (!credentials) throw new Error("Not signed in");
  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Basic ${credentials}` },
  });
  if (!response.ok) throw new Error("Session expired");
  const user = await response.json() as AuthUser;
  rememberUser(user);
  return user;
}
