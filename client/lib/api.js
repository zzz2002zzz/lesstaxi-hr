export async function api(path, body, method = body ? "POST" : "GET") {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

export const homeFor = (user) =>
  user.mustChangePassword ? "/change-password" : user.role === "admin" ? "/admin" : "/employee";