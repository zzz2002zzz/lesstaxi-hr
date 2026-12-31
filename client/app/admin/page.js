"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import Header, { useUser } from "@/lib/Header";

const FIELDS = [["employeeId", "Employee ID"], ["fullName", "Full name"], ["email", "Email"],
  ["phone", "Phone"], ["department", "Department"], ["designation", "Designation"]];

export default function Admin() {
  const user = useUser("admin");
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");

  const load = useCallback(() =>
    api(`/employees?search=${encodeURIComponent(search)}`)
      .then((d) => setEmployees(d.employees))
      .catch((e) => setMessage(e.message)), [search]);

  useEffect(() => { if (user) load(); }, [user, load]);

  async function save(e) {
    e.preventDefault();
    const form = e.target;
    const body = Object.fromEntries(new FormData(form));
    try {
      const data = editing
        ? await api(`/employees/${editing._id}`, body, "PUT")
        : await api("/employees", body);
      setMessage(editing ? "Employee updated"
        : `Employee added. Temporary password (shown only once): ${data.temporaryPassword}`);
      setEditing(null);
      setProfile(null);
      form.reset();
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function deactivate(emp) {
    if (!window.confirm(`Deactivate ${emp.fullName}?`)) return;
    try {
      await api(`/employees/${emp._id}/deactivate`, undefined, "PATCH");
      setMessage("Employee deactivated");
      setProfile(null);
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (!user) return <p className="p-6">Loading...</p>;

  return (
    <main className="mx-auto max-w-4xl p-4">
      <Header user={user} links={[["/admin/report", "Attendance report"]]} />
      {message && <p role="status" className="mb-4 rounded border p-3 break-all">{message}</p>}

      <h2 className="text-xl font-bold mb-2">{editing ? "Edit employee" : "Add employee"}</h2>
      <form key={editing?._id || "new"} onSubmit={save} className="grid gap-3 sm:grid-cols-2 mb-8">
        {FIELDS.map(([name, label]) => (
          <label key={name}>{label}
            <input name={name} type={name === "email" ? "email" : "text"} required
              defaultValue={editing?.[name] || ""} className="mt-1 w-full border rounded p-2" />
          </label>
        ))}
        <button className="rounded bg-blue-600 text-white p-2">{editing ? "Save changes" : "Add employee"}</button>
        {editing && <button type="button" onClick={() => setEditing(null)} className="border rounded p-2">Cancel</button>}
      </form>

      {profile && (
        <section className="mb-6 rounded border p-4">
          <h2 className="text-xl font-bold mb-2">Employee profile</h2>
          {FIELDS.map(([name, label]) => <p key={name}>{label}: {profile[name]}</p>)}
          <p>Status: {profile.isActive ? "Active" : "Deactivated"}</p>
          <button onClick={() => setProfile(null)} className="mt-2 underline">Close</button>
        </section>
      )}

      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name"
        className="mb-3 w-full border rounded p-2" />
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr><th className="p-2">Name</th><th className="p-2">ID</th><th className="p-2">Status</th><th className="p-2">Actions</th></tr></thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id} className="border-t">
                <td className="p-2">{emp.fullName}</td>
                <td className="p-2">{emp.employeeId}</td>
                <td className="p-2">{emp.isActive ? "Active" : "Deactivated"}</td>
                <td className="p-2 space-x-3 whitespace-nowrap">
                  <button onClick={() => setProfile(emp)} className="underline">View</button>
                  <button onClick={() => setEditing(emp)} className="underline">Edit</button>
                  {emp.isActive && <button onClick={() => deactivate(emp)} className="underline text-red-500">Deactivate</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!employees.length && <p className="p-2">No employees found.</p>}
      </div>
    </main>
  );
}