"use client";

import { useEffect, useState } from "react";

type OrderStatus = "PENDING"|"CONFIRMED"|"PREPARING"|"SHIPPED"|"DELIVERED"|"CANCELLED";

interface AdminOrder {
  id: string;
  publicToken: string;
  status: OrderStatus;
  subtotal: number;
  total: number;
  customerName: string;
  customerPhone: string;
  city: string;
  paymentMethod: string;
  adminNotes: string | null;
  createdAt: string;
  items: Array<{ productName: string; quantity: number; lineTotal: number }>;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");

  const load = async () => {
    const params = status === "ALL" ? "" : `?status=${status}`;
    const response = await fetch(`/api/admin/orders${params}`);
    if (response.ok) setOrders(await response.json());
  };
  useEffect(() => { void load(); }, [status]);

  const update = async (id: string, patch: { status?: OrderStatus; adminNotes?: string }) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    await load();
  };

  return (
    <div className="mx-auto max-w-7xl" data-testid="admin-orders-page">
      <h1 className="text-3xl font-bold text-white">Commandes</h1>
      <select
        value={status}
        onChange={(event) => setStatus(event.target.value as OrderStatus | "ALL")}
        className="mt-5 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-white"
        data-testid="admin-orders-status-filter"
      >
        <option value="ALL">Tous</option>
        {["PENDING","CONFIRMED","PREPARING","SHIPPED","DELIVERED","CANCELLED"].map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <div className="mt-6 space-y-4" data-testid="admin-orders-list">
        {orders.map((order) => (
          <article key={order.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5" data-testid={`admin-order-${order.id}`}>
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <h2 className="font-bold text-white">{order.customerName} · {order.customerPhone}</h2>
                <p className="text-sm text-slate-400">{order.city} · {order.paymentMethod} · {order.publicToken.slice(0, 8).toUpperCase()}</p>
                <p className="mt-2 text-lg font-bold text-[#FDCD1A]">{Number(order.total).toLocaleString()} MAD</p>
              </div>
              <select
                value={order.status}
                onChange={(event) => void update(order.id, { status: event.target.value as OrderStatus })}
                className="h-fit rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                data-testid={`admin-order-status-${order.id}`}
              >
                {["PENDING","CONFIRMED","PREPARING","SHIPPED","DELIVERED","CANCELLED"].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <textarea
              defaultValue={order.adminNotes || ""}
              onBlur={(event) => void update(order.id, { adminNotes: event.target.value })}
              className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
              placeholder="Notes internes"
              data-testid={`admin-order-notes-${order.id}`}
            />
          </article>
        ))}
      </div>
    </div>
  );
}
