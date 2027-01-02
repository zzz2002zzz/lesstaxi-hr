"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import Header, { useUser } from "@/lib/Header";

const time = (d) => d ? new Date(d).toLocaleTimeString("en-GB", { timeZone: "Asia/Colombo" }) : "Open";
const hours = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;
const thisMonth = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date()).slice(0, 7);

function downloadCsv(report) {
  const rows = [["Date", "Check in", "Check out", "Day total"]];
  report.days.forEach((day) =>
    day.sessions.forEach((s) =>
      rows.push([day.date, time(s.checkIn), time(s.checkOut), hours(day.totalMinutes)])));
  rows.push(["Month total", "", "", hours(report.totalMinutes)]);
  const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `attendance-${report.employee.employeeId}-${report.month}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function Report() {
  const user = useUser("admin");
  const [employees, setEmployees] = useState([]);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) api("/employees").then((d) => setEmployees(d.employees)).catch((e) => setError(e.message));
  }, [user]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setReport(null);
    try {
      const query = new URLSearchParams(new FormData(e.target));
      setReport(await api(`/attendance/report?${query}`));
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) return <p className="p-6">Loading...</p>;

  return (
    <main className="mx-auto max-w-4xl p-4">
      <Header user={user} links={[["/admin", "Employees"]]} />
      <h1 className="text-xl font-bold mb-3">Monthly attendance report</h1>
      <form onSubmit={submit} className="flex flex-wrap gap-3 mb-6">
        <select name="employee" required aria-label="Employee" className="border rounded p-2 bg-background">
          <option value="">Select employee</option>
          {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName} ({e.employeeId})</option>)}
        </select>
        <input name="month" type="month" required aria-label="Month" min="2020-01"
          defaultValue={thisMonth()} className="border rounded p-2" />
        <button className="rounded bg-blue-600 text-white px-4 py-2">Show report</button>
      </form>
      {error && <p role="alert" className="text-red-500">{error}</p>}
      {report && (
        <>
          <p className="text-lg font-bold mb-3">Month total: {hours(report.totalMinutes)}</p>
          <button onClick={() => downloadCsv(report)} className="mb-3 rounded border px-3 py-2">
            Download CSV
          </button>
          {!report.days.length && <p>No attendance for this month.</p>}
          {report.days.map((day) => (
            <section key={day.date} className="border-t py-3">
              <h2 className="font-bold">{day.date}: {hours(day.totalMinutes)}</h2>
              {day.sessions.map((s) => <p key={s.checkIn}>{time(s.checkIn)} to {time(s.checkOut)}</p>)}
            </section>
          ))}
        </>
      )}
    </main>
  );
}