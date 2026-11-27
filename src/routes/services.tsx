import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, RotateCw } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { type Service, inr } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/services")({ component: ServicesPage });

type FormValues = {
  name: string;
  description: string;
  price: number;
  gst: number;
  recurring: boolean;
  frequency?: "Monthly" | "Quarterly" | "Annually";
};

export function ServicesPage() {
  const { items, create, update, remove } = useApiCollection<Service>("services");
  const canEdit = canMutate("services");
  const [open, setOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { gst: 18, recurring: true, frequency: "Monthly" },
  });
  const {
    register: editRegister,
    handleSubmit: handleEditSubmit,
    watch: watchEdit,
    setValue: setEditValue,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm<FormValues>({
    defaultValues: { gst: 18, recurring: true, frequency: "Monthly" },
  });
  const recurring = watch("recurring");
  const editRecurring = watchEdit("recurring");

  useEffect(() => {
    if (!editingService) return;
    resetEdit({
      name: editingService.name,
      description: editingService.description,
      price: editingService.price,
      gst: editingService.gst,
      recurring: editingService.recurring,
      frequency: editingService.frequency ?? "Monthly",
    });
  }, [editingService, resetEdit]);

  const onSubmit = async (d: FormValues) => {
    const s = await create({
      name: d.name,
      description: d.description,
      price: Number(d.price),
      gst: Number(d.gst),
      recurring: d.recurring,
      frequency: d.recurring ? d.frequency : undefined,
      status: "Active",
    });
    if (!s) return;
    toast.success(`Service ${s.name} added`);
    reset();
    setOpen(false);
  };

  const onEditSubmit = async (d: FormValues) => {
    if (!editingService) return;
    const next: Service = {
      ...editingService,
      name: d.name,
      description: d.description,
      price: Number(d.price),
      gst: Number(d.gst),
      recurring: d.recurring,
      frequency: d.recurring ? d.frequency : undefined,
    };
    if (!(await update(next))) return;
    toast.success(`Service ${next.name} updated`);
    setEditingService(null);
    resetEdit();
  };

  return (
    <>
      <PageHeader
        title="Services"
        subtitle={`${items.length} catalog items`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canEdit}>
                <Plus className="h-4 w-4 mr-1" />
                Add Service
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>Add new service</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label>Service name *</Label>
                  <Input
                    {...register("name", { required: true })}
                    placeholder="GST Return Filing"
                  />
                  {errors.name && <p className="text-xs text-destructive">Required</p>}
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Description</Label>
                  <Textarea {...register("description")} rows={2} />
                </div>
                <div className="space-y-1.5">
                  <Label>Default price (₹) *</Label>
                  <Input type="number" {...register("price", { required: true, min: 1 })} />
                </div>
                <div className="space-y-1.5">
                  <Label>GST %</Label>
                  <Select defaultValue="18" onValueChange={(v) => setValue("gst", Number(v))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[0, 5, 12, 18, 28].map((g) => (
                        <SelectItem key={g} value={String(g)}>
                          {g}%
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end gap-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={recurring}
                      onCheckedChange={(v) => setValue("recurring", v)}
                      id="rec"
                    />
                    <Label htmlFor="rec">Recurring</Label>
                  </div>
                </div>
                {recurring && (
                  <div className="col-span-2 space-y-1.5">
                    <Label>Renewal frequency</Label>
                    <Select
                      defaultValue="Monthly"
                      onValueChange={(v) => setValue("frequency", v as FormValues["frequency"])}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                        <SelectItem value="Annually">Annually</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <DialogFooter className="col-span-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save service</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>GST</TableHead>
                  <TableHead>Recurring</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground line-clamp-1">
                        {s.description}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">{inr(s.price)}</TableCell>
                    <TableCell>{s.gst}%</TableCell>
                    <TableCell>
                      {s.recurring ? (
                        <span className="inline-flex items-center gap-1 text-xs text-primary">
                          <RotateCw className="h-3 w-3" />
                          {s.frequency}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">One-time</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={s.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        disabled={!canEdit}
                        onClick={() => setEditingService(s)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        disabled={!canEdit}
                        onClick={() => {
                          void remove(s.id).then((removed) => removed && toast.success("Deleted"));
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(editingService)}
        onOpenChange={(open) => !open && setEditingService(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit service</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit(onEditSubmit)} className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>Service name *</Label>
              <Input
                {...editRegister("name", { required: true })}
                placeholder="GST Return Filing"
              />
              {editErrors.name && <p className="text-xs text-destructive">Required</p>}
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Description</Label>
              <Textarea {...editRegister("description")} rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label>Default price (₹) *</Label>
              <Input type="number" {...editRegister("price", { required: true, min: 1 })} />
            </div>
            <div className="space-y-1.5">
              <Label>GST %</Label>
              <Select
                value={String(watchEdit("gst") ?? 18)}
                onValueChange={(v) => setEditValue("gst", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[0, 5, 12, 18, 28].map((g) => (
                    <SelectItem key={g} value={String(g)}>
                      {g}%
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-3">
              <div className="flex items-center gap-2">
                <Switch
                  checked={editRecurring}
                  onCheckedChange={(v) => setEditValue("recurring", v)}
                  id="edit-rec"
                />
                <Label htmlFor="edit-rec">Recurring</Label>
              </div>
            </div>
            {editRecurring && (
              <div className="col-span-2 space-y-1.5">
                <Label>Renewal frequency</Label>
                <Select
                  value={watchEdit("frequency") ?? "Monthly"}
                  onValueChange={(v) => setEditValue("frequency", v as FormValues["frequency"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    <SelectItem value="Quarterly">Quarterly</SelectItem>
                    <SelectItem value="Annually">Annually</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditingService(null)}>
                Cancel
              </Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
