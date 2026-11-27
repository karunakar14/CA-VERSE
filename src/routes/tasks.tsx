import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, LayoutGrid, List, Calendar as CalendarIcon, GripVertical } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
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
import { type Task } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/tasks")({ component: TasksPage });

const COLUMNS: Task["status"][] = ["Todo", "In Progress", "Review", "Done"];

type FormValues = {
  title: string;
  client: string;
  assignee: string;
  priority: Task["priority"];
  deadline: string;
  status: Task["status"];
};

export function TasksPage() {
  const { items, create } = useApiCollection<Task>("tasks");
  const canEdit = canMutate("tasks");
  const [view, setView] = useState<"list" | "calendar">("list");
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const { register, handleSubmit, reset, setValue, watch } = useForm<FormValues>({
    defaultValues: { priority: "Medium", status: "Todo" },
  });

  const calendarItems = useMemo(() => {
    if (!selectedDate) return [];
    const key = selectedDate.toISOString().slice(0, 10);
    return items.filter((t) => t.deadline === key);
  }, [items, selectedDate]);

  const onSubmit = async (d: FormValues) => {
    const next = await create({
      title: d.title,
      client: d.client,
      assignee: d.assignee,
      priority: d.priority,
      deadline: d.deadline,
      status: d.status,
    });
    if (!next) return;
    toast.success("Task added");
    reset({ priority: "Medium", status: "Todo" });
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Tasks"
        subtitle={`${items.length} tasks across the team`}
        actions={
          <>
            <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
              <TabsList>
                {/* <TabsTrigger value="kanban"><LayoutGrid className="h-3.5 w-3.5 mr-1" />Kanban</TabsTrigger> */}
                <TabsTrigger value="list"><List className="h-3.5 w-3.5 mr-1" />List</TabsTrigger>
                {/* <TabsTrigger value="calendar"><CalendarIcon className="h-3.5 w-3.5 mr-1" />Calendar</TabsTrigger> */}
              </TabsList>
            </Tabs>
            {/* <Button variant="outline" onClick={() => setView("calendar")}><CalendarIcon className="h-4 w-4 mr-1" />Calendar</Button> */}
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button disabled={!canEdit}><Plus className="h-4 w-4 mr-1" />New Task</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader><DialogTitle>Create task</DialogTitle></DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-1.5">
                    <Label>Title *</Label>
                    <Input {...register("title", { required: true })} placeholder="Prepare GSTR-3B working" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Client *</Label>
                    <Input {...register("client", { required: true })} placeholder="Mehta Textiles Pvt Ltd" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Assignee *</Label>
                    <Input {...register("assignee", { required: true })} placeholder="Priya Shah" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Priority</Label>
                    <Select value={watch("priority")} onValueChange={(v) => setValue("priority", v as Task["priority"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Status</Label>
                    <Select value={watch("status")} onValueChange={(v) => setValue("status", v as Task["status"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Todo">Todo</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Review">Review</SelectItem>
                        <SelectItem value="Done">Done</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <Label>Deadline</Label>
                    <Input type="date" {...register("deadline", { required: true })} />
                  </div>
                  <DialogFooter className="col-span-2">
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="submit">Save task</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />
{/* 
      {view === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const colTasks = items.filter((t) => t.status === col);
            return (
              <div key={col} className="flex flex-col">
                <div className="flex items-center justify-between px-2 mb-2">
                  <h3 className="text-sm font-semibold text-foreground">{col}</h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">{colTasks.length}</span>
                </div>
                <div className="space-y-2 bg-muted/40 rounded-lg p-2 min-h-[200px]">
                  {colTasks.map((t) => (
                    <Card key={t.id} className="cursor-pointer hover:shadow-sm transition-shadow">
                      <CardContent className="p-3">
                        <div className="flex items-start gap-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground/50 mt-0.5 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium leading-snug">{t.title}</p>
                            <p className="text-xs text-muted-foreground mt-1">{t.client}</p>
                            <div className="flex items-center justify-between mt-3">
                              <StatusBadge status={t.priority} />
                              <span className="text-[10px] text-muted-foreground">{t.deadline}</span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-2">
                              <div className="h-5 w-5 rounded-full bg-primary text-primary-foreground grid place-items-center text-[9px] font-semibold">
                                {t.assignee.split(" ").map((s) => s[0]).join("")}
                              </div>
                              <span className="text-[11px] text-muted-foreground">{t.assignee}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )
        :  */}
        {view === "calendar" ? (
          <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
            <Card>
              <CardContent className="p-3">
                <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold">Tasks due on selected date</h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedDate ? selectedDate.toDateString() : "Pick a date"}
                  </p>
                </div>
                <div className="space-y-2">
                  {calendarItems.length > 0 ? calendarItems.map((t) => (
                    <div key={t.id} className="rounded-md border p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium">{t.title}</p>
                          <p className="text-xs text-muted-foreground">{t.client}</p>
                        </div>
                        <StatusBadge status={t.priority} />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {t.assignee} · {t.status}
                      </p>
                    </div>
                  )) : (
                    <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                      No tasks due on this date.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-mono text-xs">{t.id}</TableCell>
                      <TableCell className="font-medium">{t.title}</TableCell>
                      <TableCell className="text-muted-foreground">{t.client}</TableCell>
                      <TableCell>{t.assignee}</TableCell>
                      <TableCell><StatusBadge status={t.priority} /></TableCell>
                      <TableCell className="text-muted-foreground">{t.deadline}</TableCell>
                      <TableCell><StatusBadge status={t.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
    </>
  );
}
