import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Calendar as CalendarIcon, ShieldCheck, Clock, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { type Compliance } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/compliance")({ component: CompliancePage });

type FormValues = {
  client: string;
  type: Compliance["type"];
  period: string;
  dueDate: string;
  status: Compliance["status"];
  ackNo?: string;
};

export function CompliancePage() {
  const { items, create } = useApiCollection<Compliance>("compliance");
  const canEdit = canMutate("compliance");
  const [tab, setTab] = useState<"all" | "GST" | "ITR" | "TDS" | "ROC">("all");
  const [open, setOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const { register, handleSubmit, reset, setValue, watch } = useForm<FormValues>({
    defaultValues: { type: "GSTR-1", status: "Pending" },
  });

  const filtered = items.filter((c) =>
    tab === "all" ? true :
    tab === "GST" ? c.type.startsWith("GSTR") :
    tab === "ROC" ? c.type.startsWith("ROC") :
    c.type === tab,
  );

  const pending = items.filter((c) => c.status === "Pending").length;
  const overdue = items.filter((c) => c.status === "Overdue").length;
  const filed = items.filter((c) => c.status === "Filed").length;
  const calendarItems = useMemo(() => {
    if (!selectedDate) return [];
    const key = selectedDate.toISOString().slice(0, 10);
    return items.filter((c) => c.dueDate === key);
  }, [items, selectedDate]);
  const dueDateList = useMemo(
    () => [...items].sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [items],
  );

  const onSubmit = async (d: FormValues) => {
    const next = await create({
      client: d.client,
      type: d.type,
      period: d.period,
      dueDate: d.dueDate,
      status: d.status,
      ackNo: d.ackNo,
    });
    if (!next) return;
    toast.success("Filing added");
    reset({ type: "GSTR-1", status: "Pending" });
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Compliance"
        subtitle="GST · ITR · TDS · ROC tracking with due-date alerts"
        actions={
          <>
            <Button variant="outline" onClick={() => setCalendarOpen(true)}>
              <CalendarIcon className="h-4 w-4 mr-1" />Calendar
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button disabled={!canEdit}><Plus className="h-4 w-4 mr-1" />Add Filing</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader><DialogTitle>Add filing</DialogTitle></DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-1.5">
                    <Label>Client *</Label>
                    <Input {...register("client", { required: true })} placeholder="Mehta Textiles Pvt Ltd" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Type</Label>
                    <Select value={watch("type")} onValueChange={(v) => setValue("type", v as Compliance["type"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GSTR-1">GSTR-1</SelectItem>
                        <SelectItem value="GSTR-3B">GSTR-3B</SelectItem>
                        <SelectItem value="GSTR-9">GSTR-9</SelectItem>
                        <SelectItem value="ITR">ITR</SelectItem>
                        <SelectItem value="TDS">TDS</SelectItem>
                        <SelectItem value="ROC AOC-4">ROC AOC-4</SelectItem>
                        <SelectItem value="ROC MGT-7">ROC MGT-7</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Status</Label>
                    <Select value={watch("status")} onValueChange={(v) => setValue("status", v as Compliance["status"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Filed">Filed</SelectItem>
                        <SelectItem value="Overdue">Overdue</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Period</Label>
                    <Input {...register("period", { required: true })} placeholder="Apr 2026" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Due date</Label>
                    <Input type="date" {...register("dueDate", { required: true })} />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <Label>Ack number</Label>
                    <Input {...register("ackNo")} placeholder="AB220526X" />
                  </div>
                  <DialogFooter className="col-span-2">
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="submit">Save filing</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total filings" value={String(items.length)} icon={ShieldCheck} accent="primary" />
        <StatCard label="Filed" value={String(filed)} icon={ShieldCheck} accent="success" />
        <StatCard label="Pending" value={String(pending)} icon={Clock} accent="warning" />
        <StatCard label="Overdue" value={String(overdue)} icon={AlertCircle} accent="destructive" />
      </div>

      <Card className="mb-6">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold">Compliance due dates</h3>
              <p className="text-xs text-muted-foreground">
                Complete list of client-wise compliance deadlines.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setCalendarOpen(true)}>
              <CalendarIcon className="h-4 w-4 mr-1" />Open calendar
            </Button>
          </div>
          <div className="max-h-[20rem] space-y-2 overflow-y-auto pr-1">
            {dueDateList.length > 0 ? dueDateList.map((item) => (
              <div key={item.id} className="rounded-lg border p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.client}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.type} · {item.period}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Due date</p>
                    <p className="font-medium">{item.dueDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Ack #</p>
                    <p className="font-mono text-xs">{item.ackNo ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Client ID</p>
                    <p className="font-mono text-xs">{item.id}</p>
                  </div>
                </div>
              </div>
            )) : (
              <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                No compliance due dates available.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="GST">GST</TabsTrigger>
          <TabsTrigger value="ITR">ITR</TabsTrigger>
          <TabsTrigger value="TDS">TDS</TabsTrigger>
          <TabsTrigger value="ROC">ROC</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Due date</TableHead>
                    <TableHead>Ack #</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs">{c.id}</TableCell>
                      <TableCell className="font-medium">{c.client}</TableCell>
                      <TableCell><span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">{c.type}</span></TableCell>
                      <TableCell>{c.period}</TableCell>
                      <TableCell className="text-muted-foreground">{c.dueDate}</TableCell>
                      <TableCell className="font-mono text-xs">{c.ackNo ?? "—"}</TableCell>
                      <TableCell><StatusBadge status={c.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={calendarOpen} onOpenChange={setCalendarOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Compliance calendar</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
            <div className="space-y-3">
              <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} />
              <div className="rounded-lg border bg-muted/30 p-3">
                <p className="text-sm font-semibold">Selected date</p>
                <p className="text-xs text-muted-foreground">
                  {selectedDate ? selectedDate.toDateString() : "Pick a date"}
                </p>
                <div className="mt-3 space-y-2">
                  {calendarItems.length > 0 ? calendarItems.map((item) => (
                    <div key={item.id} className="rounded-md border bg-background p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium">{item.client}</p>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {item.type} · {item.period}
                      </p>
                    </div>
                  )) : (
                    <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                      No filings due on the selected date.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold">Compliance due dates</p>
                <p className="text-xs text-muted-foreground">
                  Full list of upcoming and past compliance deadlines.
                </p>
              </div>
              <div className="max-h-[32rem] space-y-2 overflow-y-auto pr-1">
                {dueDateList.length > 0 ? dueDateList.map((item) => (
                  <div key={item.id} className="rounded-lg border p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{item.client}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.type} · {item.period}
                        </p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Due date</p>
                        <p className="font-medium">{item.dueDate}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Ack #</p>
                        <p className="font-mono text-xs">{item.ackNo ?? "—"}</p>
                      </div>
                    </div>
                  </div>
                )) : (
                  <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                    No compliance due dates available.
                  </p>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
