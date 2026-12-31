"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import Header, { useUser } from "@/lib/Header";

const time = (d) => d ? new Date(d).toLocaleTimeString("en-GB", { timeZone: "Asia/Colombo" }) : "Open";
const hours = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;

function Day({ day }) {
  return (
    <section className="border-t py-3">
      <h3 className="font-bold">{day.date}: {hours(day.totalMinutes)}</h3>
      {day.sessions.map((s) => <p key={s.checkIn}>{time(s.checkIn)} to {time(s.checkOut)}</p>)}
    </section>
  );
}

export default function Employee() {
  const user = useUser("employee");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() =>
    api("/attendance/me").then(setData).catch((e) => setError(e.message)), []);

  useEffect(() => { if (user) load(); }, [user, load]);

  async function act(action) {
    setBusy(true);
    setError("");
    try {
      await api(`/attendance/${action}`, undefined, "POST");
    } catch (e) {
      setError(e.message);
    }
    await load();
    setBusy(false);
  }

  if (!user || !data) return <p className="p-6">{error || "Loading..."}</p>;

  return (
    <main className="mx-auto max-w-2xl p-4">
      <Header user={user} />
      <p className="mb-3 text-lg">Status: <strong>{data.checkedIn ? "Checked in" : "Checked out"}</strong></p>
      <button disabled={busy} onClick={() => act(data.checkedIn ? "check-out" : "check-in")}
        className="w-full rounded bg-blue-600 text-white p-3 mb-4 disabled:opacity-50">
        {data.checkedIn ? "Check out" : "Check in"}
      </button>
      {error && <p role="alert" className="text-red-500 mb-3">{error}</p>}

      <h2 className="text-xl font-bold mt-4 mb-2">Today</h2>
      {data.today ? <Day day={data.today} /> : <p>No activity today.</p>}

      <h2 className="text-xl font-bold mt-6 mb-2">History</h2>
      {data.history.map((day) => <Day key={day.date} day={day} />)}
      {!data.history.length && <p>No attendance yet.</p>}
    </main>
  );
}