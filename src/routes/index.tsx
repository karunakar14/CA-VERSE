import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  FileText,
  ReceiptText,
  ShieldAlert,
  Clock,
  Landmark,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  compliances,
  invoices,
  revenueYearlyData,
  revenueMonthlyData,
  pendingYearlyData,
  pendingMonthlyData,
  filingStatusData,
  inr,
} from "@/lib/mock-data";

export const Route = createFileRoute("/")({ component: DashboardPage });

const PIE_COLORS = ["var(--success)", "var(--warning)"];

function formatInrAxisTick(value: number) {
  return inr(value);
}

const CHART_MARGIN = { top: 5, right: 8, bottom: 0, left: 6 };
const Y_AXIS_WIDTH = 78;

export function DashboardPage({
  onNavigate,
}: {
  onNavigate?: (page: "reports" | "invoices" | "compliance") => void;
}) {
  const [revenueView, setRevenueView] = useState<"yearly" | "monthly">("yearly");
  const [pendingView, setPendingView] = useState<"yearly" | "monthly">("yearly");

  const upcoming = compliances.filter((c) => c.status !== "Filed").slice(0, 5);
  const recentInv = invoices.slice(0, 5);
  const revenueData = revenueView === "yearly" ? revenueYearlyData : revenueMonthlyData;
  const pendingData = pendingView === "yearly" ? pendingYearlyData : pendingMonthlyData;

  const latestRevenue = revenueData.at(-1);
  const previousRevenue = revenueData.at(-2);
  const latestPending = pendingData.at(-1);
  const previousPending = pendingData.at(-2);

  const revenueDelta =
    latestRevenue && previousRevenue
      ? ((latestRevenue.revenue - previousRevenue.revenue) / previousRevenue.revenue) * 100
      : 0;
  const pendingDelta =
    latestPending && previousPending
      ? ((latestPending.pending - previousPending.pending) / previousPending.pending) * 100
      : 0;
  const gstDuesMonthly = 14;
  const tdsMonthly = 8;
  const tdsQuarterly = 4;

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of revenue, pendency and compliance · FY 2026-27"
        actions={
          <>
            {/* <Button variant="outline" onClick={() => onNavigate("reports")}>View Reports</Button> */}
            <Button onClick={() => onNavigate?.("invoices")}>New Invoice</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Revenue"
          value={latestRevenue ? inr(latestRevenue.revenue) : "—"}
          delta={
            revenueDelta >= 0
              ? `+${revenueDelta.toFixed(1)}% vs previous ${revenueView === "yearly" ? "year" : "month"}`
              : `${revenueDelta.toFixed(1)}% vs previous ${revenueView === "yearly" ? "year" : "month"}`
          }
          deltaPositive={revenueDelta >= 0}
          icon={IndianRupee}
          accent="primary"
        />
        <StatCard
          label="Total Pendency"
          value={latestPending ? inr(latestPending.pending) : "—"}
          delta={
            pendingDelta <= 0
              ? `${Math.abs(pendingDelta).toFixed(1)}% lower than previous ${pendingView === "yearly" ? "year" : "month"}`
              : `+${pendingDelta.toFixed(1)}% vs previous ${pendingView === "yearly" ? "year" : "month"}`
          }
          deltaPositive={pendingDelta <= 0}
          icon={Clock}
          accent="warning"
        />
        <StatCard
          label="GST Dues (Monthly)"
          value={String(gstDuesMonthly)}
          delta="Monthly filings due"
          icon={ShieldAlert}
          accent="destructive"
        />
        <StatCard
          label="TDS Filings"
          value={`${tdsMonthly} / ${tdsQuarterly}`}
          delta="Monthly / quarterly"
          deltaPositive
          icon={Landmark}
          accent="success"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Revenue Drilldown
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Switch between annual performance and monthly detail.
              </p>
            </div>
            <div className="flex rounded-md border p-1">
              <Button
                type="button"
                size="sm"
                variant={revenueView === "yearly" ? "default" : "ghost"}
                onClick={() => setRevenueView("yearly")}
              >
                Yearly
              </Button>
              <Button
                type="button"
                size="sm"
                variant={revenueView === "monthly" ? "default" : "ghost"}
                onClick={() => setRevenueView("monthly")}
              >
                Monthly
              </Button>
            </div>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={CHART_MARGIN}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="col" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--success)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="period" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  width={Y_AXIS_WIDTH}
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickMargin={2}
                  tickFormatter={formatInrAxisTick}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => inr(v)}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--primary)"
                  fill="url(#rev)"
                  strokeWidth={2}
                  name="Billed"
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  stroke="var(--success)"
                  fill="url(#col)"
                  strokeWidth={2}
                  name="Collected"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-warning-foreground" /> Pending Drilldown
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Track total pendency by year and drill into month-by-month balances.
              </p>
            </div>
            <div className="flex rounded-md border p-1">
              <Button
                type="button"
                size="sm"
                variant={pendingView === "yearly" ? "default" : "ghost"}
                onClick={() => setPendingView("yearly")}
              >
                Yearly
              </Button>
              <Button
                type="button"
                size="sm"
                variant={pendingView === "monthly" ? "default" : "ghost"}
                onClick={() => setPendingView("monthly")}
              >
                Monthly
              </Button>
            </div>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pendingData} margin={CHART_MARGIN}>
                <defs>
                  <linearGradient id="pending" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--warning)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--warning)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="period" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  width={Y_AXIS_WIDTH}
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickMargin={2}
                  tickFormatter={formatInrAxisTick}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => inr(v)}
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  stroke="var(--warning)"
                  fill="url(#pending)"
                  strokeWidth={2}
                  name="Pendency"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning-foreground" /> Upcoming Compliance
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => onNavigate?.("compliance")}>
              View all
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {upcoming.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.client}</TableCell>
                    <TableCell>{c.type}</TableCell>
                    <TableCell className="text-muted-foreground">{c.dueDate}</TableCell>
                    <TableCell className="text-right">
                      <StatusBadge status={c.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-primary" /> GST Filing Status
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={filingStatusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                >
                  {filingStatusData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <ReceiptText className="h-4 w-4 text-primary" /> Recent Invoices
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => onNavigate?.("invoices")}>
              View all
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentInv.map((i) => (
                  <TableRow key={i.id}>
                    <TableCell className="font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                        {i.id}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{i.client}</TableCell>
                    <TableCell className="text-right font-medium">{inr(i.total)}</TableCell>
                    <TableCell className="text-right">
                      <StatusBadge status={i.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} margin={CHART_MARGIN}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="period" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  width={Y_AXIS_WIDTH}
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickMargin={2}
                  tickFormatter={formatInrAxisTick}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => inr(v)}
                />
                <Bar dataKey="revenue" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Billed vs collected</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData} margin={CHART_MARGIN}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="period" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  width={Y_AXIS_WIDTH}
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickMargin={2}
                  tickFormatter={formatInrAxisTick}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => inr(v)}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name="Billed"
                />
                <Line
                  type="monotone"
                  dataKey="collected"
                  stroke="var(--success)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name="Collected"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
