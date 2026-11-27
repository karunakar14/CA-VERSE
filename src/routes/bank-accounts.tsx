import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import { Plus, Star, Pencil, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { type BankAccount } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/bank-accounts")({ component: BankAccountsPage });

type FormValues = {
  bankName: string;
  holder: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  upi?: string;
  primary: boolean;
};

export function BankAccountsPage() {
  const { items, setItems, create, update, remove } = useApiCollection<BankAccount>("bank-accounts");
  const canEdit = canMutate("bank-accounts");
  const [open, setOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<BankAccount | null>(null);
  const { register, handleSubmit, reset, setValue, watch } = useForm<FormValues>({
    defaultValues: {
      primary: false,
    },
  });
  const {
    register: editRegister,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    setValue: setEditValue,
    watch: watchEdit,
  } = useForm<FormValues>({
    defaultValues: {
      primary: false,
    },
  });

  useEffect(() => {
    if (!editingBank) return;
    resetEdit({
      bankName: editingBank.bankName,
      holder: editingBank.holder,
      accountNumber: editingBank.accountNumber,
      ifsc: editingBank.ifsc,
      branch: editingBank.branch,
      upi: editingBank.upi,
      primary: editingBank.primary,
    });
  }, [editingBank, resetEdit]);

  const onSubmit = async (d: FormValues) => {
    const next = await create({
      bankName: d.bankName,
      holder: d.holder,
      accountNumber: d.accountNumber,
      ifsc: d.ifsc,
      branch: d.branch,
      upi: d.upi,
      primary: d.primary,
    });
    if (!next) return;
    if (d.primary) {
      await Promise.all(items.map((bank) => update({ ...bank, primary: false })));
      setItems((current) => current.map((bank) => ({ ...bank, primary: false })));
      setItems((current) => current.map((bank) => bank.id === next.id ? next : bank));
    }
    toast.success(`Bank account ${next.bankName} added`);
    reset({ primary: false });
    setOpen(false);
  };

  const onEditSubmit = async (d: FormValues) => {
    if (!editingBank) return;
    const next: BankAccount = {
      ...editingBank,
      bankName: d.bankName,
      holder: d.holder,
      accountNumber: d.accountNumber,
      ifsc: d.ifsc,
      branch: d.branch,
      upi: d.upi,
      primary: d.primary,
    };
    const saved = await update(next);
    if (!saved) return;
    if (d.primary) {
      await Promise.all(items.filter((bank) => bank.id !== next.id).map((bank) => update({ ...bank, primary: false })));
      setItems((current) => current.map((bank) => ({ ...bank, primary: bank.id === next.id })));
    }
    toast.success(`Bank account ${next.bankName} updated`);
    setEditingBank(null);
    resetEdit();
  };

  return (
    <>
      <PageHeader
        title="Bank Accounts"
        subtitle="Accounts that appear on invoices and receipts"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canEdit}><Plus className="h-4 w-4 mr-1" />Add Account</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Add bank account</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
                <Field label="Bank name" required {...register("bankName", { required: true })} />
                <Field label="Account holder" required {...register("holder", { required: true })} />
                <Field label="Account number" required mono {...register("accountNumber", { required: true })} />
                <Field label="IFSC" required mono {...register("ifsc", { required: true })} />
                <div className="col-span-2 space-y-1.5">
                  <Label>Branch</Label>
                  <Input {...register("branch", { required: true })} placeholder="Andheri East, Mumbai" />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>UPI ID</Label>
                  <Input {...register("upi")} placeholder="sharmaca@hdfc" />
                </div>
                <div className="col-span-2 flex items-center justify-between rounded-md border p-3">
                  <div>
                    <p className="text-sm font-medium">Primary account</p>
                    <p className="text-xs text-muted-foreground">This account will be highlighted on invoices.</p>
                  </div>
                  <Switch checked={watch("primary")} onCheckedChange={(v) => setValue("primary", v)} />
                </div>
                <DialogFooter className="col-span-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Save account</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((b) => (
          <Card key={b.id} className="relative">
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle className="text-base">{b.bankName}</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">{b.holder}</p>
              </div>
              {b.primary && (
                <Badge className="bg-primary/10 text-primary border-primary/30" variant="outline">
                  <Star className="h-3 w-3 mr-1 fill-current" />Primary
                </Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Field label="Account #" value={b.accountNumber} mono />
                <Field label="IFSC" value={b.ifsc} mono />
                <Field label="Branch" value={b.branch} />
                <Field label="UPI" value={b.upi ?? "—"} mono />
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1" disabled={!canEdit}
                  onClick={() => setEditingBank(b)}>
                  <Pencil className="h-3.5 w-3.5 mr-1" />Edit
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive" disabled={!canEdit}
                onClick={() => {
                  void remove(b.id).then((removed) => removed && toast.success("Deleted"));
                }}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={Boolean(editingBank)} onOpenChange={(open) => !open && setEditingBank(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit bank account</DialogTitle></DialogHeader>
          <form onSubmit={handleEditSubmit(onEditSubmit)} className="grid grid-cols-2 gap-4">
            <Field label="Bank name" required {...editRegister("bankName", { required: true })} />
            <Field label="Account holder" required {...editRegister("holder", { required: true })} />
            <Field label="Account number" required mono {...editRegister("accountNumber", { required: true })} />
            <Field label="IFSC" required mono {...editRegister("ifsc", { required: true })} />
            <div className="col-span-2 space-y-1.5">
              <Label>Branch</Label>
              <Input {...editRegister("branch", { required: true })} placeholder="Andheri East, Mumbai" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>UPI ID</Label>
              <Input {...editRegister("upi")} placeholder="sharmaca@hdfc" />
            </div>
            <div className="col-span-2 flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="text-sm font-medium">Primary account</p>
                <p className="text-xs text-muted-foreground">This account will be highlighted on invoices.</p>
              </div>
              <Switch checked={watchEdit("primary")} onCheckedChange={(v) => setEditValue("primary", v)} />
            </div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditingBank(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({
  label,
  mono,
  value,
  required,
  ...props
}: { label: string; value?: string; mono?: boolean; required?: boolean } & ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <p className="text-[10px] uppercase text-muted-foreground tracking-wider">{label}</p>
      {value !== undefined ? (
        <p className={mono ? "font-mono text-xs mt-0.5" : "text-sm mt-0.5"}>{value}</p>
      ) : (
        <Input className={mono ? "font-mono" : ""} {...props} />
      )}
    </div>
  );
}
