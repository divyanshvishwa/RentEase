"use client";

import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { RequireAuth } from "@/components/RequireAuth";
import { useAdminUsers } from "@/hooks/useApi";
import { adminService } from "@/services";
import { formatDate } from "@/lib/format";

function AdminUsers() {
  const { data } = useAdminUsers();
  const qc = useQueryClient();

  const toggle = async (id: string, active: boolean) => {
    try {
      await adminService.toggleUser(id, !active);
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("Updated");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Users</h1>
      <div className="mt-6 card overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data?.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.role}</td>
                <td className="px-4 py-3">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      u.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {u.isActive ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => toggle(u.id, u.isActive)}
                    className="text-sm text-brand-700 hover:underline"
                  >
                    {u.isActive ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["ADMIN"]}>
      <AdminUsers />
    </RequireAuth>
  );
}
