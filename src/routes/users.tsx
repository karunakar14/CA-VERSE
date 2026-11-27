import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Shield } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type Client, type User } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/users")({ component: UsersPage });

const ROLE_TONE: Record<string, string> = {
  "Super Admin": "bg-destructive/10 text-destructive border-destructive/30",
  "CA Partner": "bg-primary/10 text-primary border-primary/30",
  "Accountant": "bg-success/15 text-success border-success/30",
  "Auditor": "bg-warning/15 text-warning-foreground border-warning/40",
  "Staff": "bg-muted text-muted-foreground border-border",
  "Client Portal": "bg-accent text-accent-foreground border-border",
};

type FormValues = {
  name: string;
  email: string;
  password?: string;
  clientId?: string;
  role: User["role"];
  status: User["status"];
};

export function UsersPage({ canManage = false }: { canManage?: boolean }) {
  const { items, create, update, remove } = useApiCollection<User>("users");
  const { items: clients } = useApiCollection<Client>("clients");
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { register, handleSubmit, reset, setValue, watch } = useForm<FormValues>({
    defaultValues: { name: "", email: "", password: "Test@123", role: "Staff", status: "Active" },
  });
  const {
    register: editRegister,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    setValue: setEditValue,
    watch: watchEdit,
  } = useForm<FormValues>({
    defaultValues: { name: "", email: "", role: "Staff", status: "Active" },
  });

  useEffect(() => {
    if (!editingUser) return;
    resetEdit({
      name: editingUser.name,
      email: editingUser.email,
      clientId: editingUser.clientId ?? "",
      role: editingUser.role,
      status: editingUser.status,
    });
  }, [editingUser, resetEdit]);

  const onSubmit = async (d: FormValues) => {
    const next = await create({
      name: d.name,
      email: d.email,
      password: d.password,
      clientId: d.clientId,
      role: d.role,
      status: d.status,
      lastLogin: new Date().toISOString().slice(0, 16).replace("T", " "),
    });
    if (!next) return;
    toast.success("User invited");
    reset({ name: "", email: "", password: "Test@123", clientId: "", role: "Staff", status: "Active" });
    setOpen(false);
  };

  const onEditSubmit = async (d: FormValues) => {
    if (!editingUser) return;
    const next: User = {
      ...editingUser,
      name: d.name,
      email: d.email,
      clientId: d.clientId || undefined,
      role: d.role,
      status: d.status,
    };
    if (!(await update(next))) return;
    toast.success("User updated");
    setEditingUser(null);
    resetEdit();
  };

  return (
    <>
      <PageHeader
        title="Staff & Users"
        subtitle="Role-based access · permissions managed per role"
        actions={canManage ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-1" />Invite User</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Invite user</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label>Name *</Label>
                  <Input {...register("name", { required: true })} placeholder="Amit Kulkarni" />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Email *</Label>
                  <Input type="email" {...register("email", { required: true })} placeholder="amit@sharmaca.in" />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Temporary password *</Label>
                  <Input type="password" autoComplete="new-password" {...register("password", { required: true, minLength: 8 })} />
                  <p className="text-xs text-muted-foreground">Default: Test@123. Share login details with the user through a secure channel.</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Role</Label>
                  <Select value={watch("role")} onValueChange={(v) => setValue("role", v as User["role"])}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Super Admin", "CA Partner", "Accountant", "Auditor", "Staff", "Client Portal"].map((role) => (
                        <SelectItem key={role} value={role}>{role}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select value={watch("status")} onValueChange={(v) => setValue("status", v as User["status"])}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {watch("role") === "Client Portal" && <div className="col-span-2 space-y-1.5">
                  <Label>Assigned client *</Label>
                  <Select value={watch("clientId") || undefined} onValueChange={(v) => setValue("clientId", v, { shouldValidate: true })}>
                    <SelectTrigger><SelectValue placeholder="Choose a client" /></SelectTrigger>
                    <SelectContent>{clients.map((client) => <SelectItem key={client.id} value={client.id}>{client.firmName || client.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>}
                <DialogFooter className="col-span-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Send invite</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        ) : null}
      />
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last login</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground grid place-items-center text-xs font-semibold">
                        {u.name.split(" ").map((s) => s[0]).join("")}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{u.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{u.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded border ${ROLE_TONE[u.role]}`}>
                      <Shield className="h-3 w-3" />{u.role}
                    </span>
                  </TableCell>
                  <TableCell><StatusBadge status={u.status} /></TableCell>
                  <TableCell className="text-muted-foreground text-sm">{u.lastLogin}</TableCell>
                  <TableCell className="text-right">
                    {canManage && <><Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${u.name}`} onClick={() => setEditingUser(u)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      aria-label={`Delete ${u.name}`}
                      onClick={() => {
                        void remove(u.id).then((removed) => removed && toast.success("User deleted"));
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button></>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(editingUser)} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit user</DialogTitle></DialogHeader>
          <form onSubmit={handleEditSubmit(onEditSubmit)} className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>Name *</Label>
              <Input {...editRegister("name", { required: true })} placeholder="Amit Kulkarni" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" {...editRegister("email", { required: true })} placeholder="amit@sharmaca.in" />
            </div>
            {watchEdit("role") === "Client Portal" && <div className="col-span-2 space-y-1.5">
              <Label>Assigned client *</Label>
              <Select value={watchEdit("clientId") || undefined} onValueChange={(v) => setEditValue("clientId", v)}>
                <SelectTrigger><SelectValue placeholder="Choose a client" /></SelectTrigger>
                <SelectContent>{clients.map((client) => <SelectItem key={client.id} value={client.id}>{client.firmName || client.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>}
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={watchEdit("role")} onValueChange={(v) => setEditValue("role", v as User["role"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Super Admin", "CA Partner", "Accountant", "Auditor", "Staff", "Client Portal"].map((role) => (
                    <SelectItem key={role} value={role}>{role}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={watchEdit("status")} onValueChange={(v) => setEditValue("status", v as User["status"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditingUser(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
