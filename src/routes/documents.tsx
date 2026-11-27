import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Upload, FileText, Download, Trash2, Paperclip } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type DocItem } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/documents")({ component: DocumentsPage });

type LocalDoc = DocItem & {
  dataUrl?: string;
  mimeType?: string;
};

type FormValues = {
  client: string;
  type: string;
  uploadedBy: string;
  files: FileList;
};

export function DocumentsPage() {
  const { items, create, remove } = useApiCollection<LocalDoc>("documents");
  const canEdit = canMutate("documents");
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, setValue, watch } = useForm<FormValues>({
    defaultValues: { uploadedBy: "Priya Shah", type: "GST Certificate" },
  });

  const buildEntries = async (data: FormValues): Promise<LocalDoc[]> => {
    const files = Array.from(data.files ?? []);
    const created = await Promise.all(
      files.map(
        (file, index) =>
          new Promise<LocalDoc>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              resolve({
                id: `D-${Date.now()}-${index + 1}`,
                client: data.client,
                type: data.type,
                fileName: file.name,
                uploadedBy: data.uploadedBy,
                uploadedAt: new Date().toISOString().slice(0, 10),
                sizeKb: Math.max(1, Math.round(file.size / 1024)),
                dataUrl: typeof reader.result === "string" ? reader.result : undefined,
                mimeType: file.type,
              });
            };
            reader.onerror = () => reject(new Error(`Unable to read ${file.name}`));
            reader.readAsDataURL(file);
          }),
      ),
    );
    return created;
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const created = await buildEntries(data);
      for (const document of created) {
        const result = await create(document);
        if (!result) return;
      }
      toast.success(`${created.length} document${created.length === 1 ? "" : "s"} uploaded`);
      reset({ uploadedBy: "Priya Shah", type: "GST Certificate" });
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Upload failed");
    }
  };

  const downloadDocument = (doc: LocalDoc) => {
    if (doc.dataUrl) {
      const link = document.createElement("a");
      link.href = doc.dataUrl;
      link.download = doc.fileName;
      link.click();
      return;
    }

    const blob = new Blob(
      [
        `Document: ${doc.fileName}\n`,
        `Client: ${doc.client}\n`,
        `Type: ${doc.type}\n`,
        `Uploaded by: ${doc.uploadedBy}\n`,
        `Uploaded at: ${doc.uploadedAt}\n`,
        `Size: ${doc.sizeKb} KB\n`,
      ],
      { type: "text/plain;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = doc.fileName.replace(/\.[^.]+$/, "") + ".txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        title="Documents"
        subtitle="Client documents · PAN, GST, MOA/AOA, audit files"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canEdit}><Upload className="h-4 w-4 mr-1" />Upload</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Upload documents</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label>Client *</Label>
                  <Input {...register("client", { required: true })} placeholder="Mehta Textiles Pvt Ltd" />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Document type</Label>
                  <Select value={watch("type")} onValueChange={(v) => setValue("type", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GST Certificate">GST Certificate</SelectItem>
                      <SelectItem value="PAN Card">PAN Card</SelectItem>
                      <SelectItem value="MOA/AOA">MOA/AOA</SelectItem>
                      <SelectItem value="Bank Proof">Bank Proof</SelectItem>
                      <SelectItem value="Audit Files">Audit Files</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Uploaded by</Label>
                  <Input {...register("uploadedBy", { required: true })} placeholder="Priya Shah" />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Files</Label>
                  <Input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt" {...register("files", { required: true })} />
                  <p className="text-xs text-muted-foreground">You can upload multiple files at once.</p>
                </div>
                <DialogFooter className="col-span-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Upload files</Button>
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
                <TableHead>ID</TableHead>
                <TableHead>File</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Uploaded by</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-mono text-xs">{d.id}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-2 font-medium">
                      <FileText className="h-3.5 w-3.5 text-primary" />{d.fileName}
                    </span>
                  </TableCell>
                  <TableCell><span className="text-xs px-2 py-0.5 rounded bg-muted">{d.type}</span></TableCell>
                  <TableCell>{d.client}</TableCell>
                  <TableCell className="text-muted-foreground">{d.uploadedBy}</TableCell>
                  <TableCell className="text-muted-foreground">{d.uploadedAt}</TableCell>
                  <TableCell className="text-muted-foreground">{(d.sizeKb / 1024).toFixed(2)} MB</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => downloadDocument(d)}>
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      disabled={!canEdit}
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => {
                        void remove(d.id).then((removed) => removed && toast.success("Deleted"));
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                    <Paperclip className="mx-auto mb-2 h-6 w-6 opacity-30" />
                    No documents uploaded yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
