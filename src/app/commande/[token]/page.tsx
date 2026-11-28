import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";

export default async function OrderConfirmationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const user = await getCurrentUser();
  const order = await prisma.order.findUnique({
    where: { publicToken: token },
    include: { items: true },
  });
  if (!order) notFound();
  if (user?.role !== "ADMIN" && order.userId && order.userId !== user?.userId) notFound();

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-6 py-12" data-testid="order-confirmation-page">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center">
          <h1 className="text-3xl font-extrabold text-[#073022]">Commande confirmée</h1>
          <p className="mt-3 text-slate-600">Référence {order.publicToken.slice(0, 8).toUpperCase()}</p>
          <p className="mt-5 text-2xl font-extrabold text-[#073022]" data-testid="order-total">{Number(order.total).toLocaleString()} MAD</p>
          <p className="mt-3 text-sm text-slate-500">Statut: {order.status}</p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
