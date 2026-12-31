"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { api, homeFor } from "@/lib/api";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    api("/auth/me")
      .then(({ user }) => router.replace(homeFor(user)))
      .catch(() => router.replace("/login"));
  }, [router]);

  return <p className="p-6">Loading...</p>;
}