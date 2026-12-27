"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import useSWR from "swr";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copy } from "@/lib/copy";
import { phFormatDateTime } from "@/lib/ph-time";

type DeskData = {
  pending: {
    id: string;
    createdAt: string;
    memberName: string;
    voucherName: string;
    cost: number;
  }[];
  vouchers: {
    id: string;
    name: string;
    cost: number;
    stock: number;
    active: boolean;
  }[];
  members: {
    id: string;
    name: string;
    balance: number;
  }[];
};

async function fetchDesk(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(copy.state.error);
  return (await res.json()) as DeskData;
}

function isDeskData(payload: DeskData | { error?: string }): payload is DeskData {
  return "pending" in payload && "vouchers" in payload && "members" in payload;
}

export function BungaQueue() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useSWR("/api/admin/bunga", fetchDesk);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [voucherName, setVoucherName] = useState("");
  const [voucherCost, setVoucherCost] = useState("10");
  const [voucherStock, setVoucherStock] = useState("1");
  const [memberId, setMemberId] = useState("");
  const [points, setPoints] = useState("10");
  const [reason, setReason] = useState("");

  async function applyDesk(res: Response, success: string) {
    const payload = (await res.json().catch(() => null)) as
      | DeskData
      | { error?: string }
      | null;
    if (!res.ok || !payload || !isDeskData(payload)) {
      toast.error(
        payload && "error" in payload && payload.error
          ? payload.error
          : copy.state.error,
      );
      return false;
    }
    await mutate(payload, { revalidate: false });
    router.refresh();
    toast.success(success);
    return true;
  }

  async function review(redemptionId: string, action: "fulfill" | "cancel") {
    setBusyId(redemptionId);
    const res = await fetch("/api/admin/bunga/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ redemptionId, action }),
    });
    await applyDesk(
      res,
      action === "fulfill" ? copy.bungaReview.fulfilled : copy.bungaReview.cancelled,
    );
    setBusyId(null);
  }

  function startCreate() {
    setEditId(null);
    setVoucherName("");
    setVoucherCost("10");
    setVoucherStock("1");
  }

  function startEdit(voucher: DeskData["vouchers"][number]) {
    setEditId(voucher.id);
    setVoucherName(voucher.name);
    setVoucherCost(String(voucher.cost));
    setVoucherStock(String(voucher.stock));
  }

  async function saveVoucher(event: FormEvent) {
    event.preventDefault();
    setBusyId("voucher");
    const res = await fetch("/api/admin/bunga/vouchers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editId ?? undefined,
        name: voucherName,
        cost: Number(voucherCost),
        stock: Number(voucherStock),
      }),
    });
    const ok = await applyDesk(
      res,
      editId ? copy.bungaReview.saved : copy.bungaReview.created,
    );
    if (ok) startCreate();
    setBusyId(null);
  }

  async function adjust(event: FormEvent) {
    event.preventDefault();
    if (!memberId) {
      toast.error(copy.bungaReview.memberRequired);
      return;
    }
    if (!reason.trim()) {
      toast.error(copy.bungaReview.reasonRequired);
      return;
    }
    setBusyId("adjust");
    const res = await fetch("/api/admin/bunga/adjust", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: memberId,
        points: Number(points),
        reason: reason.trim(),
      }),
    });
    const ok = await applyDesk(res, copy.bungaReview.adjusted);
    if (ok) {
      setPoints("10");
      setReason("");
    }
    setBusyId(null);
  }

  if (isLoading) return <LoadingState className="text-muted-foreground" />;
  if (error || !data) return <p className="text-destructive">{copy.state.error}</p>;

  const selected = data.members.find((member) => member.id === memberId);

  return (
    <div className="grid min-w-0 gap-8 *:min-w-0">
      <section className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight text-secondary">
            {copy.bungaReview.queue}
          </h2>
          <p className="text-sm text-muted-foreground">
            {data.pending.length} {copy.shell.pending}
          </p>
        </div>

        {data.pending.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
            {copy.bungaReview.empty}
          </p>
        ) : (
          <ul className="grid gap-3">
            {data.pending.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] bg-card px-5 py-4 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5"
              >
                <div>
                  <p className="text-sm font-medium text-secondary">{item.memberName}</p>
                  <h3 className="landing-display mt-1 text-3xl text-secondary leading-none!">
                    {item.voucherName}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.cost} {copy.home.bunga} · {phFormatDateTime(item.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    className="h-11 rounded-full px-5"
                    disabled={busyId === item.id}
                    onClick={() => review(item.id, "fulfill")}
                  >
                    {copy.bungaReview.fulfill}
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 rounded-full px-5"
                    disabled={busyId === item.id}
                    onClick={() => review(item.id, "cancel")}
                  >
                    {copy.action.cancel}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-secondary">
            {copy.bungaReview.catalog}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {copy.bungaReview.catalogLead}
          </p>
        </div>
        <ul className="grid gap-3">
          {data.vouchers.map((voucher) => (
            <li
              key={voucher.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-card px-4 py-3 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
            >
              <div>
                <p className="font-medium text-secondary">{voucher.name}</p>
                <p className="text-sm text-muted-foreground">
                  {voucher.cost} {copy.home.bunga} · {copy.bunga.stock}: {voucher.stock}
                </p>
              </div>
              <Button
                variant="outline"
                className="h-10 rounded-full px-4"
                onClick={() => startEdit(voucher)}
              >
                {copy.action.edit}
              </Button>
            </li>
          ))}
        </ul>
        <form
          className="grid gap-3 rounded-[1.75rem] bg-card p-5 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5 sm:grid-cols-3"
          onSubmit={saveVoucher}
        >
          <div className="grid gap-2 sm:col-span-3">
            <Label htmlFor="voucher-name">{copy.field.name}</Label>
            <Input
              id="voucher-name"
              value={voucherName}
              onChange={(event) => setVoucherName(event.target.value)}
              required
              maxLength={80}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="voucher-cost">{copy.bungaReview.cost}</Label>
            <Input
              id="voucher-cost"
              type="number"
              min={1}
              step={1}
              value={voucherCost}
              onChange={(event) => setVoucherCost(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="voucher-stock">{copy.bunga.stock}</Label>
            <Input
              id="voucher-stock"
              type="number"
              min={0}
              step={1}
              value={voucherStock}
              onChange={(event) => setVoucherStock(event.target.value)}
              required
            />
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <Button
              className="h-11 rounded-full px-5"
              disabled={busyId === "voucher"}
              type="submit"
            >
              {editId ? copy.action.save : copy.bungaReview.newVoucher}
            </Button>
            {editId ? (
              <Button
                variant="outline"
                className="h-11 rounded-full px-5"
                type="button"
                onClick={startCreate}
              >
                {copy.action.cancel}
              </Button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="grid gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-secondary">
            {copy.bungaReview.adjust}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {copy.bungaReview.adjustLead}
          </p>
        </div>
        <form
          className="grid gap-3 rounded-[1.75rem] bg-card p-5 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5 sm:grid-cols-2"
          onSubmit={adjust}
        >
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="adjust-member">{copy.bungaReview.member}</Label>
            <select
              id="adjust-member"
              value={memberId}
              onChange={(event) => setMemberId(event.target.value)}
              className="h-11 rounded-2xl border border-border bg-background px-3 text-sm outline-none focus-visible:border-ring"
              required
            >
              <option value="">{copy.bungaReview.memberRequired}</option>
              {data.members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} · {member.balance} {copy.home.bunga}
                </option>
              ))}
            </select>
            {selected ? (
              <p className="text-sm text-muted-foreground">
                {selected.name} · {selected.balance} {copy.home.bunga}
              </p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="adjust-points">{copy.bungaReview.points}</Label>
            <Input
              id="adjust-points"
              type="number"
              step={1}
              value={points}
              onChange={(event) => setPoints(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="adjust-reason">{copy.bungaReview.reason}</Label>
            <Input
              id="adjust-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
              maxLength={280}
            />
          </div>
          <div>
            <Button
              className="h-11 rounded-full px-5"
              disabled={busyId === "adjust"}
              type="submit"
            >
              {copy.action.save}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
