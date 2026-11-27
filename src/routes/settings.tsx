import { createFileRoute } from "@tanstack/react-router";
import { Building2, Mail, Bell, Palette, Shield } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

type SettingsRecord = { id: string; values: Record<string, string | boolean> };
const DEFAULT_SETTINGS: Record<string, string | boolean> = {
  firmName: "Sharma & Associates", gstin: "27AAFCS1234R1Z5", pan: "AAFCS1234R", membership: "ICAI-098765",
  email: "contact@sharmaca.in", phone: "+91 98200 11223", address: "503, Business Tower, Andheri East, Mumbai 400069",
  invoicePrefix: "INV-2026-", nextNumber: "0007", dueDays: "15", defaultGst: "18",
  terms: "Payment due within 15 days. Interest @ 18% p.a. on overdue invoices.", qrCode: true, digitalSignature: true,
  gstReminders: true, overdueAlerts: true, paymentNotifications: true, dscWarnings: true, whatsappReminders: false,
  compactTables: false, showClientCodes: true, require2fa: true, autoLogout: true, logExports: true,
};

export function SettingsPage() {
  const { items, create, update, loading } = useApiCollection<SettingsRecord>("settings");
  const [values, setValues] = useState<Record<string, string | boolean>>(DEFAULT_SETTINGS);

  useEffect(() => {
    if (items[0]?.values) setValues({ ...DEFAULT_SETTINGS, ...items[0].values });
  }, [items]);

  const setText = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }));
  const setToggle = (key: string, value: boolean) => setValues((current) => ({ ...current, [key]: value }));
  const save = async (label: string) => {
    const saved = items[0]
      ? await update({ ...items[0], values })
      : await create({ values });
    if (saved) toast.success(`${label} saved`);
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Firm profile, invoice config, notifications and security" />

      <Tabs defaultValue="firm">
        <TabsList className="mb-4">
          <TabsTrigger value="firm"><Building2 className="h-3.5 w-3.5 mr-1" />Firm</TabsTrigger>
          <TabsTrigger value="invoice">Invoice</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="h-3.5 w-3.5 mr-1" />Notifications</TabsTrigger>
          <TabsTrigger value="appearance"><Palette className="h-3.5 w-3.5 mr-1" />Appearance</TabsTrigger>
          <TabsTrigger value="security"><Shield className="h-3.5 w-3.5 mr-1" />Security</TabsTrigger>
        </TabsList>

        <TabsContent value="firm">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Firm profile</CardTitle>
              <CardDescription>Appears on invoices, quotations and client portal.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Firm name" value={String(values.firmName)} onChange={(v) => setText("firmName", v)} />
              <Field label="GSTIN" value={String(values.gstin)} onChange={(v) => setText("gstin", v)} mono />
              <Field label="PAN" value={String(values.pan)} onChange={(v) => setText("pan", v)} mono />
              <Field label="Membership #" value={String(values.membership)} onChange={(v) => setText("membership", v)} />
              <Field label="Email" value={String(values.email)} onChange={(v) => setText("email", v)} type="email" />
              <Field label="Phone" value={String(values.phone)} onChange={(v) => setText("phone", v)} />
              <div className="md:col-span-2 space-y-1.5">
                <Label>Address</Label>
                <Textarea value={String(values.address)} onChange={(e) => setText("address", e.target.value)} rows={2} />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <Button disabled={loading} onClick={() => void save("Firm profile")}>Save changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoice">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invoice configuration</CardTitle>
              <CardDescription>Numbering, terms and defaults.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Invoice prefix" value={String(values.invoicePrefix)} onChange={(v) => setText("invoicePrefix", v)} />
              <Field label="Next number" value={String(values.nextNumber)} onChange={(v) => setText("nextNumber", v)} />
              <Field label="Default due (days)" value={String(values.dueDays)} onChange={(v) => setText("dueDays", v)} type="number" />
              <Field label="Default GST %" value={String(values.defaultGst)} onChange={(v) => setText("defaultGst", v)} type="number" />
              <div className="md:col-span-2 space-y-1.5">
                <Label>Terms & conditions</Label>
                <Textarea value={String(values.terms)} onChange={(e) => setText("terms", e.target.value)} rows={3} />
              </div>
              <ToggleRow label="Auto-generate QR code (UPI)" checked={Boolean(values.qrCode)} onChange={(v) => setToggle("qrCode", v)} />
              <ToggleRow label="Show digital signature" checked={Boolean(values.digitalSignature)} onChange={(v) => setToggle("digitalSignature", v)} />
              <div className="md:col-span-2 flex justify-end">
                <Button disabled={loading} onClick={() => void save("Invoice settings")}>Save changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader><CardTitle className="text-base">Notification channels</CardTitle></CardHeader>
            <CardContent className="space-y-1">
              <ToggleRow label="GST due reminders (in-app + email)" checked={Boolean(values.gstReminders)} onChange={(v) => setToggle("gstReminders", v)} />
              <Separator />
              <ToggleRow label="Invoice overdue alerts" checked={Boolean(values.overdueAlerts)} onChange={(v) => setToggle("overdueAlerts", v)} />
              <Separator />
              <ToggleRow label="Payment received notifications" checked={Boolean(values.paymentNotifications)} onChange={(v) => setToggle("paymentNotifications", v)} />
              <Separator />
              <ToggleRow label="DSC expiry warnings (30 days before)" checked={Boolean(values.dscWarnings)} onChange={(v) => setToggle("dscWarnings", v)} />
              <Separator />
              <ToggleRow label="WhatsApp reminders to clients" checked={Boolean(values.whatsappReminders)} onChange={(v) => setToggle("whatsappReminders", v)} />
              <div className="flex justify-end pt-3">
                <Button disabled={loading} onClick={() => void save("Notification preferences")}>Save changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <ToggleRow label="Compact tables" checked={Boolean(values.compactTables)} onChange={(v) => setToggle("compactTables", v)} />
              <Separator />
              <ToggleRow label="Show client codes everywhere" checked={Boolean(values.showClientCodes)} onChange={(v) => setToggle("showClientCodes", v)} />
              <div className="flex justify-end pt-3">
                <Button disabled={loading} onClick={() => void save("Appearance settings")}>Save changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><Mail className="h-4 w-4" />Security</CardTitle>
              <CardDescription>Two-factor auth, sessions and audit log.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              <ToggleRow label="Require 2FA for all admins" checked={Boolean(values.require2fa)} onChange={(v) => setToggle("require2fa", v)} />
              <Separator />
              <ToggleRow label="Auto-logout after 30 min of inactivity" checked={Boolean(values.autoLogout)} onChange={(v) => setToggle("autoLogout", v)} />
              <Separator />
              <ToggleRow label="Log all data exports to audit trail" checked={Boolean(values.logExports)} onChange={(v) => setToggle("logExports", v)} />
              <div className="flex justify-end pt-3">
                <Button disabled={loading} onClick={() => void save("Security settings")}>Save changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}

function Field({ label, value, onChange, type = "text", mono }: { label: string; value: string; onChange: (value: string) => void; type?: string; mono?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} className={mono ? "font-mono" : ""} />
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
