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

export const Route = createFileRoute("/settings")({ component: SettingsPage });

export function SettingsPage() {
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
              <Field label="Firm name" defaultValue="Sharma & Associates" />
              <Field label="GSTIN" defaultValue="27AAFCS1234R1Z5" mono />
              <Field label="PAN" defaultValue="AAFCS1234R" mono />
              <Field label="Membership #" defaultValue="ICAI-098765" />
              <Field label="Email" defaultValue="contact@sharmaca.in" type="email" />
              <Field label="Phone" defaultValue="+91 98200 11223" />
              <div className="md:col-span-2 space-y-1.5">
                <Label>Address</Label>
                <Textarea defaultValue="503, Business Tower, Andheri East, Mumbai 400069" rows={2} />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <Button onClick={() => toast.success("Firm profile saved")}>Save changes</Button>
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
              <Field label="Invoice prefix" defaultValue="INV-2026-" />
              <Field label="Next number" defaultValue="0007" />
              <Field label="Default due (days)" defaultValue="15" type="number" />
              <Field label="Default GST %" defaultValue="18" type="number" />
              <div className="md:col-span-2 space-y-1.5">
                <Label>Terms & conditions</Label>
                <Textarea defaultValue="Payment due within 15 days. Interest @ 18% p.a. on overdue invoices." rows={3} />
              </div>
              <ToggleRow label="Auto-generate QR code (UPI)" defaultChecked />
              <ToggleRow label="Show digital signature" defaultChecked />
              <div className="md:col-span-2 flex justify-end">
                <Button onClick={() => toast.success("Invoice settings saved")}>Save changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader><CardTitle className="text-base">Notification channels</CardTitle></CardHeader>
            <CardContent className="space-y-1">
              <ToggleRow label="GST due reminders (in-app + email)" defaultChecked />
              <Separator />
              <ToggleRow label="Invoice overdue alerts" defaultChecked />
              <Separator />
              <ToggleRow label="Payment received notifications" defaultChecked />
              <Separator />
              <ToggleRow label="DSC expiry warnings (30 days before)" defaultChecked />
              <Separator />
              <ToggleRow label="WhatsApp reminders to clients" />
              <div className="flex justify-end pt-3">
                <Button onClick={() => toast.success("Notification preferences saved")}>Save changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <ToggleRow label="Compact tables" />
              <Separator />
              <ToggleRow label="Show client codes everywhere" defaultChecked />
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
              <ToggleRow label="Require 2FA for all admins" defaultChecked />
              <Separator />
              <ToggleRow label="Auto-logout after 30 min of inactivity" defaultChecked />
              <Separator />
              <ToggleRow label="Log all data exports to audit trail" defaultChecked />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}

function Field({ label, defaultValue, type = "text", mono }: { label: string; defaultValue?: string; type?: string; mono?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input type={type} defaultValue={defaultValue} className={mono ? "font-mono" : ""} />
    </div>
  );
}

function ToggleRow({ label, defaultChecked }: { label: string; defaultChecked?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm">{label}</span>
      <Switch defaultChecked={defaultChecked} />
    </div>
  );
}
