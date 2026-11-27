export type AppRole = "Super Admin" | "CA Partner" | "Accountant" | "Auditor" | "Staff" | "Client Portal";
export type AuthUser = { email: string; name: string; role: AppRole; clientId?: string | null };
const CREDENTIALS_KEY = "caverse.credentials";
const USER_KEY = "caverse.user";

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

export async function login(email: string, password: string): Promise<AuthUser> {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api"}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.detail ?? data?.message ?? "Sign in failed");
  setCredentials(btoa(`${email.trim()}:${password}`));
  rememberUser(data as AuthUser);
  return data as AuthUser;
}

export async function currentUser(): Promise<AuthUser> {
  const credentials = getCredentials();
  if (!credentials) throw new Error("Not signed in");
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api"}/auth/me`, {
    headers: { Authorization: `Basic ${credentials}` },
  });
  if (!response.ok) throw new Error("Session expired");
  const user = await response.json() as AuthUser;
  rememberUser(user);
  return user;
}
