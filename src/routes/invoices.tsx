import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, FileDown, Printer } from "lucide-react";
import { useForm, useFieldArray } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { inr, type Invoice, type Client, type Service } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";
import { Receipt, Wallet, AlertOctagon, CheckCircle2 } from "lucide-react";
import { buildInvoicePdfDataUrl, downloadDataUrl } from "@/lib/invoice-pdf";

export const Route = createFileRoute("/invoices")({ component: InvoicesPage });

type LineItem = { service: string; qty: number; rate: number; gst: number };
type FormValues = {
  client: string;
  date: string;
  dueDate: string;
  gstType: "intra" | "inter";
  items: LineItem[];
};

export function InvoicesPage() {
  const { items, create, update } = useApiCollection<Invoice>("invoices");
  const canEdit = canMutate("invoices");
  const { items: clients } = useApiCollection<Client>("clients");
  const { items: services } = useApiCollection<Service>("services");
  const [open, setOpen] = useState(false);

  const total = items.reduce((s, i) => s + i.total, 0);
  const pending = items
    .filter((i) => i.status !== "Paid")
    .reduce((s, i) => s + (i.total - i.paid), 0);
  const overdue = items.filter((i) => i.status === "Overdue").length;
  const paidCount = items.filter((i) => i.status === "Paid").length;

  const { register, control, handleSubmit, watch, setValue, reset } = useForm<FormValues>({
    defaultValues: {
      client: clients[0] ? (clients[0].firmName ?? clients[0].name) : "",
      date: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      gstType: "intra",
      items: [{ service: services[0]?.name ?? "", qty: 1, rate: services[0]?.price ?? 0, gst: 18 }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const lineItems = watch("items");
  const gstType = watch("gstType");
  const watchedClient = watch("client");
  const firstLineService = watch("items.0.service");
  const watchedDate = watch("date");
  const watchedDueDate = watch("dueDate");

  useEffect(() => {
    if (!watchedClient && clients[0]) setValue("client", clients[0].firmName ?? clients[0].name);
  }, [clients, setValue, watchedClient]);

  useEffect(() => {
    const firstService = services[0];
    if (!firstLineService && firstService) {
      setValue("items.0.service", firstService.name);
      setValue("items.0.rate", firstService.price);
      setValue("items.0.gst", firstService.gst);
    }
  }, [firstLineService, services, setValue]);

  const subtotal = lineItems.reduce((s, l) => s + Number(l.qty || 0) * Number(l.rate || 0), 0);
  const taxTotal = lineItems.reduce(
    (s, l) => s + (Number(l.qty || 0) * Number(l.rate || 0) * Number(l.gst || 0)) / 100,
    0,
  );
  const cgst = gstType === "intra" ? taxTotal / 2 : 0;
  const sgst = gstType === "intra" ? taxTotal / 2 : 0;
  const igst = gstType === "inter" ? taxTotal : 0;
  const grandTotal = Math.round(subtotal + taxTotal);
  const nextInvoiceId = `INV-2026-${(items.length + 1).toString().padStart(4, "0")}`;

  const previewPdfDataUrl = useMemo(() => {
    return buildInvoicePdfDataUrl({
      invoiceId: nextInvoiceId,
      client: watchedClient || "Select client",
      date: watchedDate,
      dueDate: watchedDueDate,
      gstType,
      lineItems,
      subtotal,
      cgst,
      sgst,
      igst,
      total: grandTotal,
      firmName: "Sharma & Associates",
      firmEmail: "contact@sharmaca.in",
      firmPhone: "+91 98200 11223",
      firmAddress: "503, Business Tower, Andheri East, Mumbai 400069",
    });
  }, [
    watchedClient,
    watchedDate,
    watchedDueDate,
    gstType,
    lineItems,
    subtotal,
    cgst,
    sgst,
    igst,
    grandTotal,
    nextInvoiceId,
  ]);

  const onSubmit = async (d: FormValues) => {
    const inv = await create({
      id: nextInvoiceId,
      date: d.date,
      dueDate: d.dueDate,
      client: d.client,
      subtotal,
      cgst,
      sgst,
      igst,
      total: grandTotal,
      paid: 0,
      status: "Unpaid",
    });
    if (!inv) return;
    const pdfDataUrl = buildInvoicePdfDataUrl({
      invoiceId: inv.id,
      client: d.client,
      date: d.date,
      dueDate: d.dueDate,
      gstType: d.gstType,
      lineItems: d.items,
      subtotal,
      cgst,
      sgst,
      igst,
      total: grandTotal,
      firmName: "Sharma & Associates",
      firmEmail: "contact@sharmaca.in",
      firmPhone: "+91 98200 11223",
      firmAddress: "503, Business Tower, Andheri East, Mumbai 400069",
    });
    const saved = await update({ ...inv, pdfDataUrl });
    if (!saved) return;
    toast.success(`Invoice ${saved.id} created and PDF saved`);
    reset({
      date: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      gstType: "intra",
      items: [{ service: services[0]?.name ?? "", qty: 1, rate: services[0]?.price ?? 0, gst: 18 }],
    });
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Invoices"
        subtitle="GST-compliant tax invoices · Multi-template & PDF ready"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canEdit}>
                <Plus className="h-4 w-4 mr-1" />
                New Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-7xl max-h-[92vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create new invoice</DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]"
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Client *</Label>
                      <Select
                        value={watchedClient}
                        onValueChange={(v) => setValue("client", v)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select client" />
                        </SelectTrigger>
                        <SelectContent>
                          {clients.map((c) => (
                            <SelectItem key={c.id} value={c.firmName ?? c.name}>
                              {c.firmName ?? c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Invoice date</Label>
                      <Input type="date" {...register("date")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Due date</Label>
                      <Input type="date" {...register("dueDate")} />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>GST type</Label>
                      <Select
                        defaultValue="intra"
                        onValueChange={(v) => setValue("gstType", v as "intra" | "inter")}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="intra">Intra-state (CGST + SGST)</SelectItem>
                          <SelectItem value="inter">Inter-state (IGST)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Service</TableHead>
                          <TableHead className="w-20">Qty</TableHead>
                          <TableHead className="w-32">Rate (₹)</TableHead>
                          <TableHead className="w-20">GST%</TableHead>
                          <TableHead className="w-32 text-right">Amount (₹)</TableHead>
                          <TableHead className="w-10" />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {fields.map((f, idx) => {
                          const li = lineItems[idx];
                          const amt = Number(li?.qty || 0) * Number(li?.rate || 0);
                          return (
                            <TableRow key={f.id}>
                              <TableCell>
                                <Select
                                  defaultValue={f.service}
                                  onValueChange={(v) => {
                                    setValue(`items.${idx}.service`, v);
                                    const svc = services.find((s) => s.name === v);
                                    if (svc) {
                                      setValue(`items.${idx}.rate`, svc.price);
                                      setValue(`items.${idx}.gst`, svc.gst);
                                    }
                                  }}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {services.map((s) => (
                                      <SelectItem key={s.id} value={s.name}>
                                        {s.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  min={1}
                                  {...register(`items.${idx}.qty`, { valueAsNumber: true })}
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  {...register(`items.${idx}.rate`, { valueAsNumber: true })}
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  {...register(`items.${idx}.gst`, { valueAsNumber: true })}
                                />
                              </TableCell>
                              <TableCell className="text-right font-medium">{inr(amt)}</TableCell>
                              <TableCell>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive"
                                  onClick={() => remove(idx)}
                                  disabled={fields.length === 1}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      append({
                        service: services[0]?.name ?? "",
                        qty: 1,
                        rate: services[0]?.price ?? 0,
                        gst: 18,
                      })
                    }
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add line
                  </Button>

                  <div className="flex justify-end">
                    <div className="w-full sm:w-72 space-y-1.5 text-sm">
                      <Row label="Subtotal" value={inr(subtotal)} />
                      {gstType === "intra" ? (
                        <>
                          <Row label="CGST" value={inr(cgst)} />
                          <Row label="SGST" value={inr(sgst)} />
                        </>
                      ) : (
                        <Row label="IGST" value={inr(igst)} />
                      )}
                      <div className="border-t pt-2 flex justify-between font-semibold text-base">
                        <span>Grand total</span>
                        <span>{inr(grandTotal)}</span>
                      </div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Save invoice</Button>
                  </DialogFooter>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold">Live PDF Preview</h3>
                      <p className="text-xs text-muted-foreground">
                        Updates as you type and is saved with the invoice.
                      </p>
                    </div>
                    <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      {nextInvoiceId}
                    </span>
                  </div>
                  <Card className="overflow-hidden">
                    <CardContent className="p-0">
                      <iframe
                        title="Invoice PDF preview"
                        src={previewPdfDataUrl}
                        className="h-[700px] w-full border-0 bg-white"
                      />
                    </CardContent>
                  </Card>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total billed" value={inr(total)} icon={Receipt} accent="primary" />
        <StatCard label="Outstanding" value={inr(pending)} icon={Wallet} accent="warning" />
        <StatCard
          label="Overdue"
          value={String(overdue)}
          icon={AlertOctagon}
          accent="destructive"
        />
        <StatCard label="Paid" value={String(paidCount)} icon={CheckCircle2} accent="success" />
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((i) => (
                <TableRow key={i.id}>
                  <TableCell className="font-mono text-xs">{i.id}</TableCell>
                  <TableCell className="font-medium">{i.client}</TableCell>
                  <TableCell className="text-muted-foreground">{i.date}</TableCell>
                  <TableCell className="text-muted-foreground">{i.dueDate}</TableCell>
                  <TableCell className="text-right font-semibold">{inr(i.total)}</TableCell>
                  <TableCell className="text-right">{inr(i.paid)}</TableCell>
                  <TableCell>
                    <StatusBadge status={i.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      title="Download PDF"
                      onClick={() => {
                        const dataUrl = i.pdfDataUrl;
                        if (!dataUrl) {
                          toast.error("No PDF stored for this invoice yet");
                          return;
                        }
                        downloadDataUrl(dataUrl, `${i.id}.pdf`);
                      }}
                    >
                      <FileDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      title="Open PDF"
                      onClick={() => {
                        const dataUrl = i.pdfDataUrl;
                        if (!dataUrl) {
                          toast.error("No PDF stored for this invoice yet");
                          return;
                        }
                        const win = window.open(dataUrl, "_blank", "noopener,noreferrer");
                        if (!win) toast.error("Popup blocked");
                      }}
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}
