"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  useMaintenanceRequests,
  useCreateMaintenanceRequest,
  useRentals,
} from "@/hooks/useApi";
import { formatDate } from "@/lib/format";

export default function MaintenancePage() {
  const { data: requests } = useMaintenanceRequests();
  const { data: rentals } = useRentals();
  const create = useCreateMaintenanceRequest();

  const [rentalId, setRentalId] = useState("");
  const [description, setDescription] = useState("");

  const submit = async () => {
    if (!rentalId || description.length < 10) {
      return toast.error("Pick a rental and describe the issue (≥10 chars)");
    }
    try {
      await create.mutateAsync({ rentalId, description });
      toast.success("Request opened");
      setDescription("");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Maintenance</h1>

      <div className="card mt-4 p-5">
        <h2 className="font-semibold">Open a new request</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <select
            className="input"
            value={rentalId}
            onChange={(e) => setRentalId(e.target.value)}
          >
            <option value="">Choose a rental</option>
            {rentals?.map((r) => (
              <option key={r.id} value={r.id}>
                {r.product?.name ?? r.productId} · ends {formatDate(r.endDate)}
              </option>
            ))}
          </select>
          <textarea
            className="input sm:col-span-2"
            rows={3}
            placeholder="Describe the issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <button
          onClick={submit}
          disabled={create.isPending}
          className="btn-primary mt-3"
        >
          {create.isPending ? "Submitting..." : "Submit request"}
        </button>
      </div>

      <h2 className="mt-8 text-lg font-semibold">Your requests</h2>
      <div className="mt-3 space-y-3">
        {requests?.map((r) => (
          <div key={r.id} className="card p-4">
            <div className="flex justify-between">
              <p className="font-medium">{r.description}</p>
              <span className="text-xs font-semibold text-brand-700">{r.status}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">{formatDate(r.createdAt)}</p>
            {r.resolution && (
              <p className="mt-2 rounded bg-gray-50 p-2 text-sm text-gray-700">
                <span className="font-semibold">Resolution: </span>
                {r.resolution}
              </p>
            )}
          </div>
        ))}
        {requests && requests.length === 0 && (
          <p className="text-gray-500">No maintenance requests yet.</p>
        )}
      </div>
    </div>
  );
}
