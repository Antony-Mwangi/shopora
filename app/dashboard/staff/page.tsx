"use client";

import { FormEvent, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

type Staff = {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "MANAGER" | "CASHIER" | "STOREKEEPER";
  status: "ACTIVE" | "INVITED" | "SUSPENDED";
};

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("CASHIER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch("/api/staff");
    const data = (await response.json()) as { staff?: Staff[]; message?: string };
    if (!response.ok) setError(data.message ?? "Unable to load staff");
    else setStaff(data.staff ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void fetch("/api/staff")
      .then((response) => response.json())
      .then((data: { staff?: Staff[]; message?: string }) => {
        if (data.staff) setStaff(data.staff);
        else setError(data.message ?? "Unable to load staff");
        setLoading(false);
      });
  }, []);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
    });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) setError(data.message ?? "Unable to add staff");
    else {
      setEmail("");
      await load();
    }
  }

  async function update(id: string, nextRole: string, status: string) {
    const response = await fetch(`/api/staff/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole, status }),
    });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) setError(data.message ?? "Unable to update staff");
    else await load();
  }

  async function remove(id: string) {
    if (!window.confirm("Suspend this staff member's shop access?")) return;
    const response = await fetch(`/api/staff/${id}`, { method: "DELETE" });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) setError(data.message ?? "Unable to suspend staff");
    else await load();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#102A43]">Staff management</h1>
      <p className="mt-2 text-sm text-slate-500">
        Add existing Shopora accounts and assign shop roles.
      </p>
      {error && <div role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <form onSubmit={add} className="mt-7 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 flex-1 rounded-lg border border-slate-300 px-3" placeholder="Employee's registered email" />
        <select value={role} onChange={(event) => setRole(event.target.value)} className="h-11 rounded-lg border border-slate-300 px-3">
          <option value="MANAGER">Manager</option>
          <option value="CASHIER">Cashier</option>
          <option value="STOREKEEPER">Storekeeper</option>
        </select>
        <button className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> Add staff</button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        {loading ? <p className="p-6 text-sm text-slate-500">Loading staff...</p> : staff.length === 0 ? <p className="p-6 text-sm text-slate-500">No staff members yet.</p> : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead>
            <tbody className="divide-y divide-slate-100">            {staff.filter((member) => member.role !== "OWNER").map((member) => (
              <tr key={member.id}>
                <td className="px-4 py-4"><p className="font-medium text-[#102A43]">{member.name}</p><p className="text-xs text-slate-500">{member.email}</p></td>
                <td className="px-4 py-4"><select value={member.role} onChange={(event) => void update(member.id, event.target.value, member.status)} className="h-9 rounded border border-slate-300 px-2"><option value="MANAGER">Manager</option><option value="CASHIER">Cashier</option><option value="STOREKEEPER">Storekeeper</option></select></td>
                <td className="px-4 py-4"><select value={member.status} onChange={(event) => void update(member.id, member.role, event.target.value)} className="h-9 rounded border border-slate-300 px-2"><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option></select></td>
                <td className="px-4 py-4"><button type="button" onClick={() => void remove(member.id)} className="rounded p-2 text-red-600 hover:bg-red-50" aria-label={`Suspend ${member.name}`}><Trash2 className="h-5 w-5" /></button></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
