"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, homeFor } from "@/lib/api";

export default function ChangePassword() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const { user } = await api("/auth/change-password", Object.fromEntries(new FormData(e.target)));
      router.replace(homeFor(user));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6 mt-16">
      <h1 className="text-2xl font-bold mb-6">Change password</h1>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">Current password
          <input name="currentPassword" type="password" required className="mt-1 w-full border rounded p-2" />
        </label>
        <label className="block">New password (at least 8 characters)
          <input name="newPassword" type="password" minLength={8} required className="mt-1 w-full border rounded p-2" />
        </label>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button className="w-full rounded bg-blue-600 text-white p-2">Save password</button>
      </form>
    </main>
  );
}