import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { Plus, Search, Pencil, Trash2, Eye, Filter, Paperclip } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { jsPDF } from "jspdf";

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
  DialogDescription,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  services as availableServices,
  type Client,
  type ClientDocument,
  type ClientServiceAssignment,
  type ClientType,
} from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";
import { api } from "@/lib/api";

export const Route = createFileRoute("/clients")({ component: ClientsPage });

const CLIENT_TYPES: ClientType[] = [
  "Individual",
  "Proprietorship",
  "Partnership",
  "LLP",
  "Pvt Ltd",
  "Public Ltd",
  "HUF",
  "Trust",
];
const STATES_AND_UNION_TERRITORIES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

type AssigneeOption = { name: string; role: "CA_PARTNER" | "AUDITOR" | "STAFF" | "ACCOUNTANT" };
const ASSIGNEE_ROLE_LABELS: Record<AssigneeOption["role"], string> = {
  CA_PARTNER: "CA Partner",
  AUDITOR: "Auditor",
  STAFF: "Staff",
  ACCOUNTANT: "Accountant",
};

type FormValues = {
  clientType: ClientType;
  name: string;
  firmName?: string;
  frequency: "Monthly" | "Quarterly" | "Yearly";
  pan: string;
  gstin?: string;
  tan?: string;
  mobile: string;
  email: string;
  address?: string;
  city: string;
  state: string;
  pincode?: string;
  assignedTo: string;
  notes?: string;
};

type DocumentDraft = {
  id: string;
  type: string;
  file: File | null;
};

type ServiceDraft = {
  id: string;
  service: string;
  notes: string;
};

const DOCUMENT_TYPES = [
  "GST Certificate",
  "PAN Card",
  "MOA/AOA",
  "Bank Proof",
  "Audit Files",
  "Engagement Letter",
  "Other",
];

const SERVICE_OPTIONS = availableServices.map((service) => service.name);

function createBlankDocumentDraft(): DocumentDraft {
  return {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: "GST Certificate",
    file: null,
  };
}

function createBlankServiceDraft(): ServiceDraft {
  return {
    id: `service-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    service: SERVICE_OPTIONS[0] ?? "",
    notes: "",
  };
}

export function ClientsPage() {
  const { items, create, update, remove } = useApiCollection<Client>("clients");
  const [assignees, setAssignees] = useState<AssigneeOption[]>([]);
  const [assigneesLoaded, setAssigneesLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    api.list<AssigneeOption>("users/assignees")
      .then(options => { if (active) setAssignees(options); })
      .catch(error => { if (active) toast.error(error instanceof Error ? error.message : "Unable to load assignees"); })
      .finally(() => { if (active) setAssigneesLoaded(true); });
    return () => { active = false; };
  }, []);
  const canEdit = canMutate("clients");
  const [addOpen, setAddOpen] = useState(false);
  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [addDocumentDrafts, setAddDocumentDrafts] = useState<DocumentDraft[]>([
    createBlankDocumentDraft(),
  ]);
  const [editDocumentDrafts, setEditDocumentDrafts] = useState<DocumentDraft[]>([
    createBlankDocumentDraft(),
  ]);
  const [addServiceDrafts, setAddServiceDrafts] = useState<ServiceDraft[]>([
    createBlankServiceDraft(),
  ]);
  const [editServiceDrafts, setEditServiceDrafts] = useState<ServiceDraft[]>([
    createBlankServiceDraft(),
  ]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | "Active" | "Inactive">("all");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      clientType: "Pvt Ltd",
      state: "Maharashtra",
      assignedTo: "",
      frequency: "Monthly",
    },
  });
  const {
    register: editRegister,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    setValue: setEditValue,
    watch: watchEdit,
    formState: { errors: editErrors },
  } = useForm<FormValues>({
    defaultValues: {
      clientType: "Pvt Ltd",
      state: "Maharashtra",
      assignedTo: "",
      frequency: "Monthly",
    },
  });
  const assignedTo = watch("assignedTo");
  const editAssignedTo = watchEdit("assignedTo");

  useEffect(() => {
    if (!editingClient) return;
    resetEdit({
      clientType: editingClient.clientType,
      frequency: editingClient.frequency ?? "Monthly",
      name: editingClient.name,
      firmName: editingClient.firmName,
      pan: editingClient.pan,
      gstin: editingClient.gstin,
      mobile: editingClient.mobile,
      email: editingClient.email,
      city: editingClient.city,
      state: editingClient.state,
      assignedTo: editingClient.assignedTo,
    });
    setEditDocumentDrafts([createBlankDocumentDraft()]);
    setEditServiceDrafts([createBlankServiceDraft()]);
  }, [editingClient, resetEdit]);

  useEffect(() => {
    if (!assigneesLoaded) return;
    if (!assignees.some(option => option.name === assignedTo)) {
      setValue("assignedTo", assignees[0]?.name ?? "", { shouldValidate: true });
    }
    if (editingClient && !assignees.some(option => option.name === editAssignedTo)) {
      setEditValue("assignedTo", assignees[0]?.name ?? "", { shouldValidate: true });
    }
  }, [assignees, assigneesLoaded, assignedTo, editAssignedTo, editingClient, setEditValue, setValue]);

  useEffect(() => {
    if (addOpen) {
      setAddDocumentDrafts([createBlankDocumentDraft()]);
      setAddServiceDrafts([createBlankServiceDraft()]);
    }
  }, [addOpen]);

  const filtered = items.filter((c) => {
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.firmName?.toLowerCase().includes(q) ||
      c.pan.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q);
    const matchT = tab === "all" || c.status === tab;
    return matchQ && matchT;
  });

  const createDocumentEntriesFromDrafts = (drafts: DocumentDraft[]): ClientDocument[] =>
    drafts
      .filter((draft) => draft.file)
      .map((draft, index) => {
        const file = draft.file as File;
        return {
          id: `DOC-${Date.now()}-${index + 1}`,
          name: file.name,
          type: draft.type || inferDocumentType(file.name),
          uploadedAt: new Date().toISOString().slice(0, 10),
          sizeKb: Math.max(1, Math.round(file.size / 1024)),
        };
      });

  const createServiceEntriesFromDrafts = (drafts: ServiceDraft[]): ClientServiceAssignment[] =>
    drafts
      .filter((draft) => draft.service.trim())
      .map((draft, index) => ({
        id: `SRV-${Date.now()}-${index + 1}`,
        service: draft.service.trim(),
        notes: draft.notes.trim() || undefined,
      }));

  const openDocument = (doc: ClientDocument) => {
    if (!doc.name.toLowerCase().endsWith(".pdf")) {
      toast.info("Only PDF documents open in a new tab");
      return;
    }

    const pdf = new jsPDF();
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text(doc.name, 14, 20);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text(`Type: ${doc.type}`, 14, 30);
    pdf.text(`Uploaded: ${doc.uploadedAt}`, 14, 38);
    pdf.text(`Size: ${doc.sizeKb} KB`, 14, 46);
    pdf.text("Preview generated from client record.", 14, 60);

    const blob = pdf.output("blob");
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 5_000);
  };

  const onSubmit = async (data: FormValues) => {
    const documents = createDocumentEntriesFromDrafts(addDocumentDrafts);
    const services = createServiceEntriesFromDrafts(addServiceDrafts);
    const newClient: Client = {
      id: `CL-${1000 + items.length + 1}`,
      clientType: data.clientType,
      frequency: data.frequency,
      name: data.name,
      firmName: data.firmName,
      pan: data.pan,
      gstin: data.gstin,
      mobile: data.mobile,
      email: data.email,
      city: data.city,
      state: data.state,
      assignedTo: data.assignedTo,
      status: "Active",
      createdAt: new Date().toISOString().slice(0, 10),
      documents: documents.length > 0 ? documents : undefined,
      services: services.length > 0 ? services : undefined,
    };
    const savedClient = await create(newClient);
    if (!savedClient) return;
    toast.success(`Client ${savedClient.name} added`);
    reset();
    setAddDocumentDrafts([createBlankDocumentDraft()]);
    setAddServiceDrafts([createBlankServiceDraft()]);
    setAddOpen(false);
  };

  const onEditSubmit = async (data: FormValues) => {
    if (!editingClient) return;
    const newDocs = createDocumentEntriesFromDrafts(editDocumentDrafts);
    const newServices = createServiceEntriesFromDrafts(editServiceDrafts);
    const nextClient: Client = {
      ...editingClient,
      clientType: data.clientType,
      frequency: data.frequency,
      name: data.name,
      firmName: data.firmName,
      pan: data.pan,
      gstin: data.gstin,
      mobile: data.mobile,
      email: data.email,
      city: data.city,
      state: data.state,
      assignedTo: data.assignedTo,
      documents: [...(editingClient.documents ?? []), ...newDocs],
      services: [...(editingClient.services ?? []), ...newServices],
    };
    const savedClient = await update(nextClient);
    if (!savedClient) return;
    toast.success(`Client ${savedClient.name} updated`);
    setEditingClient(null);
    resetEdit();
    setEditDocumentDrafts([createBlankDocumentDraft()]);
    setEditServiceDrafts([createBlankServiceDraft()]);
  };

  const removeClientDocument = async (docId: string) => {
    if (!editingClient) return;

    const nextDocuments = (editingClient.documents ?? []).filter((doc) => doc.id !== docId);
    const nextClient: Client = {
      ...editingClient,
      documents: nextDocuments.length > 0 ? nextDocuments : undefined,
    };

    const savedClient = await update(nextClient);
    if (!savedClient) return;
    setEditingClient(savedClient);
    toast.success("Document removed");
  };

  const removeClient = async (id: string) => {
    if (await remove(id)) toast.success("Client deleted");
  };

  const selectedViewDocuments = viewingClient?.documents ?? [];
  const selectedEditDocuments = editingClient?.documents ?? [];
  const selectedViewServices = viewingClient?.services ?? [];
  const selectedEditServices = editingClient?.services ?? [];

  const updateDraft = (
    drafts: DocumentDraft[],
    setDrafts: Dispatch<SetStateAction<DocumentDraft[]>>,
    id: string,
    next: Partial<DocumentDraft>,
  ) => setDrafts(drafts.map((draft) => (draft.id === id ? { ...draft, ...next } : draft)));

  const updateServiceDraft = (
    drafts: ServiceDraft[],
    setDrafts: Dispatch<SetStateAction<ServiceDraft[]>>,
    id: string,
    next: Partial<ServiceDraft>,
  ) => setDrafts(drafts.map((draft) => (draft.id === id ? { ...draft, ...next } : draft)));

  const removeDraft = (
    drafts: DocumentDraft[],
    setDrafts: Dispatch<SetStateAction<DocumentDraft[]>>,
    id: string,
  ) =>
    setDrafts(
      drafts.length > 1 ? drafts.filter((draft) => draft.id !== id) : [createBlankDocumentDraft()],
    );

  const removeServiceDraft = (
    drafts: ServiceDraft[],
    setDrafts: Dispatch<SetStateAction<ServiceDraft[]>>,
    id: string,
  ) => setDrafts(drafts.filter((draft) => draft.id !== id));

  return (
    <>
      <PageHeader
        title="Clients"
        subtitle={`${items.length} total · ${items.filter((c) => c.status === "Active").length} active`}
        actions={
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canEdit}>
                <Plus className="h-4 w-4 mr-1" />
                Add Client
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add new client</DialogTitle>
                <DialogDescription>
                  Capture statutory and contact details. PAN is mandatory.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div className="space-y-1.5">
                  <Label>Client type</Label>
                  <Select
                    defaultValue="Pvt Ltd"
                    onValueChange={(v) => setValue("clientType", v as ClientType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CLIENT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Frequency</Label>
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
                      <SelectItem value="Yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Contact name *</Label>
                  <Input {...register("name", { required: true })} placeholder="Rohan Mehta" />
                  {errors.name && <p className="text-xs text-destructive">Required</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Firm / Business name</Label>
                  <Input {...register("firmName")} placeholder="Mehta Textiles Pvt Ltd" />
                </div>
                <div className="space-y-1.5">
                  <Label>PAN *</Label>
                  <Input
                    {...register("pan", { required: true, pattern: /^[A-Z]{5}[0-9]{4}[A-Z]$/ })}
                    placeholder="AABCM1234R"
                    className="uppercase"
                  />
                  {errors.pan && <p className="text-xs text-destructive">Invalid PAN format</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>GSTIN</Label>
                  <Input
                    {...register("gstin")}
                    placeholder="27AABCM1234R1Z5"
                    className="uppercase"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>TAN</Label>
                  <Input {...register("tan")} placeholder="MUMA12345B" className="uppercase" />
                </div>
                <div className="space-y-1.5">
                  <Label>Mobile *</Label>
                  <Input
                    {...register("mobile", { required: true, pattern: /^[0-9]{10}$/ })}
                    placeholder="98200xxxxx"
                  />
                  {errors.mobile && <p className="text-xs text-destructive">10 digit mobile</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    {...register("email", { required: true })}
                    placeholder="name@firm.com"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Address</Label>
                  <Input {...register("address")} placeholder="Street, area" />
                </div>
                <div className="space-y-1.5">
                  <Label>City *</Label>
                  <Input {...register("city", { required: true })} placeholder="Mumbai" />
                </div>
                <div className="space-y-1.5">
                  <Label>State *</Label>
                  <Select defaultValue={watch("state")} onValueChange={(v) => setValue("state", v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATES_AND_UNION_TERRITORIES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Pincode</Label>
                  <Input {...register("pincode", { pattern: /^[0-9]{6}$/ })} placeholder="400001" />
                </div>
                <div className="space-y-1.5">
                  <Label>Assigned to *</Label>
                  <input type="hidden" {...register("assignedTo", { required: "Choose an active eligible user" })} />
                  <Select
                    value={assignedTo || undefined}
                    onValueChange={(v) => setValue("assignedTo", v, { shouldValidate: true })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={assigneesLoaded ? "Select an assignee" : "Loading assignees…"} />
                    </SelectTrigger>
                    <SelectContent>
                      {assignees.map((assignee) => (
                        <SelectItem key={assignee.name} value={assignee.name}>
                          {assignee.name} · {ASSIGNEE_ROLE_LABELS[assignee.role]}
                        </SelectItem>
                      ))}
                      {assigneesLoaded && assignees.length === 0 && <SelectItem value="no-assignees" disabled>No active eligible users. Invite one first.</SelectItem>}
                    </SelectContent>
                  </Select>
                  {assigneesLoaded && assignees.length === 0 && <p className="text-xs text-muted-foreground">Invite an active CA Partner, Auditor, Staff member, or Accountant before creating a client.</p>}
                  {errors.assignedTo && <p className="text-xs text-destructive">{errors.assignedTo.message}</p>}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Notes</Label>
                  <Textarea {...register("notes")} placeholder="Any internal notes" rows={2} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <Label>Assign services</Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setAddServiceDrafts((current) => [...current, createBlankServiceDraft()])
                      }
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add another
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Assign one or more services to this client.
                  </p>
                  <div className="space-y-3">
                    {addServiceDrafts.length > 0 ? (
                      addServiceDrafts.map((draft, index) => (
                        <ServiceDraftRow
                          key={draft.id}
                          index={index + 1}
                          draft={draft}
                          onServiceChange={(service) =>
                            updateServiceDraft(addServiceDrafts, setAddServiceDrafts, draft.id, {
                              service,
                            })
                          }
                          onNotesChange={(notes) =>
                            updateServiceDraft(addServiceDrafts, setAddServiceDrafts, draft.id, {
                              notes,
                            })
                          }
                          onRemove={() =>
                            removeServiceDraft(addServiceDrafts, setAddServiceDrafts, draft.id)
                          }
                        />
                      ))
                    ) : (
                      <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                        No service rows. Click Add another to assign a service.
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <Label>Attach client documents</Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setAddDocumentDrafts((current) => [...current, createBlankDocumentDraft()])
                      }
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add another
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Add one or more documents. Each row lets you choose the document type and file.
                  </p>
                  <div className="space-y-3">
                    {addDocumentDrafts.map((draft, index) => (
                      <DocumentDraftRow
                        key={draft.id}
                        index={index + 1}
                        draft={draft}
                        onTypeChange={(type) =>
                          updateDraft(addDocumentDrafts, setAddDocumentDrafts, draft.id, { type })
                        }
                        onFileChange={(file) =>
                          updateDraft(addDocumentDrafts, setAddDocumentDrafts, draft.id, { file })
                        }
                        onRemove={() =>
                          removeDraft(addDocumentDrafts, setAddDocumentDrafts, draft.id)
                        }
                      />
                    ))}
                  </div>
                </div>
                <DialogFooter className="sm:col-span-2">
                  <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save client</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, firm, PAN, ID..."
                className="pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="Active">Active</TabsTrigger>
                <TabsTrigger value="Inactive">Inactive</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-1" />
              More filters
            </Button>
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name / Firm</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Frequency</TableHead>
                  <TableHead>PAN</TableHead>
                  <TableHead>GSTIN</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Assigned</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs">{c.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-muted-foreground">{c.firmName ?? "—"}</div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-0.5 rounded bg-muted">{c.clientType}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">
                        {c.frequency ?? "Monthly"}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{c.pan}</TableCell>
                    <TableCell className="font-mono text-xs">{c.gstin ?? "—"}</TableCell>
                    <TableCell>{c.city}</TableCell>
                    <TableCell>{c.assignedTo}</TableCell>
                    <TableCell>
                      <StatusBadge status={c.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setViewingClient(c)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={!canEdit}
                          onClick={() => setEditingClient(c)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          disabled={!canEdit}
                          onClick={() => void removeClient(c.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="text-center py-8 text-sm text-muted-foreground"
                    >
                      No clients found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(viewingClient)}
        onOpenChange={(open) => !open && setViewingClient(null)}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Client details</DialogTitle>
            <DialogDescription>{viewingClient?.firmName ?? viewingClient?.name}</DialogDescription>
          </DialogHeader>
          {viewingClient && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 text-sm">
                <DetailRow label="Client type" value={viewingClient.clientType} />
                <DetailRow label="Frequency" value={viewingClient.frequency ?? "Monthly"} />
                <DetailRow label="Contact" value={viewingClient.name} />
                <DetailRow label="PAN" value={viewingClient.pan} mono />
                <DetailRow label="GSTIN" value={viewingClient.gstin ?? "—"} mono />
                <DetailRow label="Mobile" value={viewingClient.mobile} mono />
                <DetailRow label="Email" value={viewingClient.email} />
                <DetailRow label="City" value={viewingClient.city} />
                <DetailRow label="State" value={viewingClient.state} />
                <DetailRow label="Assigned to" value={viewingClient.assignedTo} />
                <DetailRow label="Status" value={viewingClient.status} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Documents</h3>
                  <span className="text-xs text-muted-foreground">
                    {selectedViewDocuments.length} attached
                  </span>
                </div>
                <div className="space-y-2">
                  {selectedViewDocuments.length > 0 ? (
                    selectedViewDocuments.map((doc) => (
                      <DocumentRow key={doc.id} doc={doc} onOpen={openDocument} />
                    ))
                  ) : (
                    <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                      No documents attached yet.
                    </p>
                  )}
                </div>
                <div className="space-y-3 rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Services</h3>
                    <span className="text-xs text-muted-foreground">
                      {selectedViewServices.length} assigned
                    </span>
                  </div>
                  <div className="space-y-2">
                    {selectedViewServices.length > 0 ? (
                      selectedViewServices.map((service) => (
                        <div key={service.id} className="rounded-md border p-3">
                          <p className="text-sm font-medium">{service.service}</p>
                          {service.notes ? (
                            <p className="mt-1 text-xs text-muted-foreground">{service.notes}</p>
                          ) : null}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No services assigned yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingClient)}
        onOpenChange={(open) => !open && setEditingClient(null)}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit client</DialogTitle>
            <DialogDescription>
              Update client details and attach more documents if needed.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={handleEditSubmit(onEditSubmit)}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div className="space-y-1.5">
              <Label>Client type</Label>
              <Select
                value={watchEdit("clientType")}
                onValueChange={(v) => setEditValue("clientType", v as ClientType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CLIENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Frequency</Label>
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
                  <SelectItem value="Yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Contact name *</Label>
              <Input {...editRegister("name", { required: true })} placeholder="Rohan Mehta" />
              {editErrors.name && <p className="text-xs text-destructive">Required</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Firm / Business name</Label>
              <Input {...editRegister("firmName")} placeholder="Mehta Textiles Pvt Ltd" />
            </div>
            <div className="space-y-1.5">
              <Label>PAN *</Label>
              <Input
                {...editRegister("pan", { required: true, pattern: /^[A-Z]{5}[0-9]{4}[A-Z]$/ })}
                placeholder="AABCM1234R"
                className="uppercase"
              />
              {editErrors.pan && <p className="text-xs text-destructive">Invalid PAN format</p>}
            </div>
            <div className="space-y-1.5">
              <Label>GSTIN</Label>
              <Input
                {...editRegister("gstin")}
                placeholder="27AABCM1234R1Z5"
                className="uppercase"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Mobile *</Label>
              <Input
                {...editRegister("mobile", { required: true, pattern: /^[0-9]{10}$/ })}
                placeholder="98200xxxxx"
              />
              {editErrors.mobile && <p className="text-xs text-destructive">10 digit mobile</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input
                type="email"
                {...editRegister("email", { required: true })}
                placeholder="name@firm.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label>City *</Label>
              <Input {...editRegister("city", { required: true })} placeholder="Mumbai" />
            </div>
            <div className="space-y-1.5">
              <Label>State *</Label>
              <Select value={watchEdit("state")} onValueChange={(v) => setEditValue("state", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {STATES_AND_UNION_TERRITORIES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Assigned to *</Label>
              <input type="hidden" {...editRegister("assignedTo", { required: "Choose an active eligible user" })} />
              <Select
                value={editAssignedTo || undefined}
                onValueChange={(v) => setEditValue("assignedTo", v, { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={assigneesLoaded ? "Select an assignee" : "Loading assignees…"} />
                </SelectTrigger>
                <SelectContent>
                  {assignees.map((assignee) => (
                    <SelectItem key={assignee.name} value={assignee.name}>
                      {assignee.name} · {ASSIGNEE_ROLE_LABELS[assignee.role]}
                    </SelectItem>
                  ))}
                  {assigneesLoaded && assignees.length === 0 && <SelectItem value="no-assignees" disabled>No active eligible users. Invite one first.</SelectItem>}
                </SelectContent>
              </Select>
              {assigneesLoaded && assignees.length === 0 && <p className="text-xs text-muted-foreground">Invite an active CA Partner, Auditor, Staff member, or Accountant before assigning this client.</p>}
              {editErrors.assignedTo && <p className="text-xs text-destructive">{editErrors.assignedTo.message}</p>}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <Label>Assign more services</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setEditServiceDrafts((current) => [...current, createBlankServiceDraft()])
                  }
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add another
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Append more services without removing the existing ones.
              </p>
              <div className="space-y-3">
                {editServiceDrafts.length > 0 ? (
                  editServiceDrafts.map((draft, index) => (
                    <ServiceDraftRow
                      key={draft.id}
                      index={index + 1}
                      draft={draft}
                      onServiceChange={(service) =>
                        updateServiceDraft(editServiceDrafts, setEditServiceDrafts, draft.id, {
                          service,
                        })
                      }
                      onNotesChange={(notes) =>
                        updateServiceDraft(editServiceDrafts, setEditServiceDrafts, draft.id, {
                          notes,
                        })
                      }
                      onRemove={() =>
                        removeServiceDraft(editServiceDrafts, setEditServiceDrafts, draft.id)
                      }
                    />
                  ))
                ) : (
                  <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                    No service rows. Click Add another to assign a service.
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <Label>Attach more documents</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setEditDocumentDrafts((current) => [...current, createBlankDocumentDraft()])
                  }
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add another
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Add more attachments without replacing the client’s existing documents.
              </p>
              <div className="space-y-3">
                {editDocumentDrafts.map((draft, index) => (
                  <DocumentDraftRow
                    key={draft.id}
                    index={index + 1}
                    draft={draft}
                    onTypeChange={(type) =>
                      updateDraft(editDocumentDrafts, setEditDocumentDrafts, draft.id, { type })
                    }
                    onFileChange={(file) =>
                      updateDraft(editDocumentDrafts, setEditDocumentDrafts, draft.id, { file })
                    }
                    onRemove={() =>
                      removeDraft(editDocumentDrafts, setEditDocumentDrafts, draft.id)
                    }
                  />
                ))}
              </div>
            </div>
            <div className="sm:col-span-2 space-y-3 rounded-md border p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Existing documents</h3>
                  <p className="text-xs text-muted-foreground">
                    These are already attached to this client.
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {selectedEditDocuments.length} files
                </span>
              </div>
              <div className="space-y-2">
                {selectedEditDocuments.length > 0 ? (
                  selectedEditDocuments.map((doc) => (
                    <DocumentRow
                      key={doc.id}
                      doc={doc}
                      onOpen={openDocument}
                      onRemove={() => removeClientDocument(doc.id)}
                    />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No documents attached yet.</p>
                )}
              </div>
            </div>
            <div className="sm:col-span-2 space-y-3 rounded-md border p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Existing services</h3>
                  <p className="text-xs text-muted-foreground">
                    These are already assigned to this client.
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {selectedEditServices.length} services
                </span>
              </div>
              <div className="space-y-2">
                {selectedEditServices.length > 0 ? (
                  selectedEditServices.map((service) => (
                    <div key={service.id} className="rounded-md border p-3">
                      <p className="text-sm font-medium">{service.service}</p>
                      {service.notes ? (
                        <p className="mt-1 text-xs text-muted-foreground">{service.notes}</p>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No services assigned yet.</p>
                )}
              </div>
            </div>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditingClient(null)}>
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

function inferDocumentType(fileName: string) {
  const lower = fileName.toLowerCase();
  if (lower.includes("gst")) return "GST Document";
  if (lower.includes("pan")) return "PAN Card";
  if (lower.includes("bank")) return "Bank Proof";
  if (lower.includes("aadhaar")) return "Aadhaar";
  if (lower.includes("mou") || lower.includes("moa")) return "MOA / AOA";
  if (lower.includes("audit")) return "Audit File";
  if (lower.endsWith(".pdf")) return "PDF";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png")) return "Image";
  return "Attachment";
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b pb-2 last:border-b-0 last:pb-0">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className={mono ? "font-mono text-xs text-right" : "text-sm text-right"}>{value}</span>
    </div>
  );
}

function DocumentRow({
  doc,
  onOpen,
  onRemove,
}: {
  doc: ClientDocument;
  onOpen: (doc: ClientDocument) => void;
  onRemove?: () => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-md border p-3">
      <div className="h-8 w-8 shrink-0 rounded-md bg-primary/10 text-primary grid place-items-center">
        <Paperclip className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{doc.name}</p>
            <p className="text-xs text-muted-foreground">{doc.type}</p>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">{doc.sizeKb} KB</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Uploaded on {doc.uploadedAt}</p>
      </div>
      {doc.name.toLowerCase().endsWith(".pdf") && (
        <div className="flex shrink-0 flex-col gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => onOpen(doc)}>
            Open PDF
          </Button>
          {onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={onRemove}
            >
              Remove
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function DocumentDraftRow({
  index,
  draft,
  onTypeChange,
  onFileChange,
  onRemove,
}: {
  index: number;
  draft: DocumentDraft;
  onTypeChange: (type: string) => void;
  onFileChange: (file: File | null) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-md border p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Document {index}</p>
          <p className="text-xs text-muted-foreground">Choose a type and attach a file.</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          Remove
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Type</Label>
          <Select value={draft.type} onValueChange={onTypeChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOCUMENT_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>File</Label>
          <Input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
          />
          <p className="text-[11px] text-muted-foreground">
            {draft.file ? draft.file.name : "No file selected"}
          </p>
        </div>
      </div>
    </div>
  );
}

function ServiceDraftRow({
  index,
  draft,
  onServiceChange,
  onNotesChange,
  onRemove,
}: {
  index: number;
  draft: ServiceDraft;
  onServiceChange: (service: string) => void;
  onNotesChange: (notes: string) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-md border p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Service {index}</p>
          <p className="text-xs text-muted-foreground">Select a service and add optional notes.</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          Remove
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Service</Label>
          <Select value={draft.service} onValueChange={onServiceChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SERVICE_OPTIONS.map((service) => (
                <SelectItem key={service} value={service}>
                  {service}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Frequency</Label>
          <Input
            value={draft.notes}
            onChange={(event) => onNotesChange(event.target.value)}
            placeholder="Monthly / quarterly / annual"
          />
        </div>
      </div>
    </div>
  );
}
