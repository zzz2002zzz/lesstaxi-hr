"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, homeFor } from "@/lib/api";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { user } = await api("/auth/login", Object.fromEntries(new FormData(e.target)));
      router.replace(homeFor(user));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6 mt-16">
      <h1 className="text-2xl font-bold mb-6">LessTaxi HR Login</h1>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">Email
          <input name="email" type="email" required className="mt-1 w-full border rounded p-2" />
        </label>
        <label className="block">Password
          <input name="password" type={show ? "text" : "password"} required className="mt-1 w-full border rounded p-2" />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          Show password
        </label>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button disabled={busy} className="w-full rounded bg-blue-600 text-white p-2 disabled:opacity-50">
          {busy ? "Logging in..." : "Log in"}
        </button>
      </form>
    </main>
  );
}