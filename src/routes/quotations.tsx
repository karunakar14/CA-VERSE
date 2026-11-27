import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, FileDown, Mail, FileCheck2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { inr, type Quotation } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/quotations")({ component: QuotationsPage });

type FormValues = {
  client: string;
  date: string;
  validTill: string;
  service: string;
  qty: number;
  rate: number;
  gst: number;
  status: Quotation["status"];
};

export function QuotationsPage() {
  const { items: rows, create } = useApiCollection<Quotation>("quotations");
  const canEdit = canMutate("quotations");
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, setValue, watch } = useForm<FormValues>({
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      status: "Draft",
      gst: 18,
      qty: 1,
      rate: 0,
    },
  });

  const subtotal = Number(watch("qty") || 0) * Number(watch("rate") || 0);
  const gstAmount = subtotal * (Number(watch("gst") || 0) / 100);
  const total = Math.round(subtotal + gstAmount);

  const onSubmit = async (data: FormValues) => {
    const next = await create({
      client: data.client,
      date: data.date,
      validTill: data.validTill,
      items: [{ service: data.service, qty: data.qty, rate: data.rate, gst: data.gst }],
      total,
      status: data.status,
    });
    if (!next) return;
    toast.success("Quotation created");
    reset({
      date: new Date().toISOString().slice(0, 10),
      validTill: "",
      client: "",
      service: "",
      qty: 1,
      rate: 0,
      gst: 18,
      status: "Draft",
    });
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Quotations"
        subtitle={`${rows.length} quotes · ${rows.filter((q) => q.status === "Sent").length} awaiting response`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canEdit}>
                <Plus className="h-4 w-4 mr-1" />
                New Quotation
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create quotation</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label>Client *</Label>
                  <Input
                    {...register("client", { required: true })}
                    placeholder="Mehta Textiles Pvt Ltd"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Quotation date</Label>
                  <Input type="date" {...register("date", { required: true })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Valid till</Label>
                  <Input type="date" {...register("validTill", { required: true })} />
                </div>
                <div className="col-span-2 grid gap-4 rounded-lg border p-4">
                  <p className="text-sm font-semibold">First line item</p>
                  <div className="space-y-1.5">
                    <Label>Service *</Label>
                    <Input
                      {...register("service", { required: true })}
                      placeholder="GST Return Filing"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label>Qty</Label>
                      <Input
                        type="number"
                        min={1}
                        {...register("qty", { valueAsNumber: true, min: 1 })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Rate (₹)</Label>
                      <Input
                        type="number"
                        min={0}
                        {...register("rate", { valueAsNumber: true, min: 0 })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>GST %</Label>
                      <Input
                        type="number"
                        min={0}
                        {...register("gst", { valueAsNumber: true, min: 0 })}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select
                    value={watch("status")}
                    onValueChange={(v) => setValue("status", v as Quotation["status"])}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Sent">Sent</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                      <SelectItem value="Expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Total</Label>
                  <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm font-semibold">
                    {inr(total)}
                  </div>
                </div>
                <DialogFooter className="col-span-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Create quotation</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quote #</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Valid till</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-mono text-xs">{q.id}</TableCell>
                  <TableCell className="font-medium">{q.client}</TableCell>
                  <TableCell className="text-muted-foreground">{q.date}</TableCell>
                  <TableCell className="text-muted-foreground">{q.validTill}</TableCell>
                  <TableCell>{q.items.length}</TableCell>
                  <TableCell className="text-right font-semibold">{inr(q.total)}</TableCell>
                  <TableCell>
                    <StatusBadge status={q.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="PDF">
                        <FileDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Email">
                        <Mail className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-success"
                        title="Convert to invoice"
                      >
                        <FileCheck2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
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
