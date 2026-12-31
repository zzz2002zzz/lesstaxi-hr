"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, homeFor } from "@/lib/api";

export function useUser(role) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  useEffect(() => {
    api("/auth/me")
      .then(({ user }) => {
        if (user.mustChangePassword || user.role !== role) router.replace(homeFor(user));
        else setUser(user);
      })
      .catch(() => router.replace("/login"));
  }, [role, router]);
  return user;
}

export default function Header({ user, links = [] }) {
  const router = useRouter();
  async function logout() {
    await api("/auth/logout", undefined, "POST");
    router.replace("/login");
  }
  return (
    <header className="flex flex-wrap items-center gap-4 border-b pb-3 mb-6">
      <strong className="mr-auto">LessTaxi HR: {user.fullName}</strong>
      {links.map(([href, label]) => <Link key={href} href={href} className="underline">{label}</Link>)}
      <button onClick={logout} className="border rounded px-3 py-1">Log out</button>
    </header>
  );
}