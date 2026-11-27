// Centralized mock data for the CA Firm Management System.
// Replace with API calls once backend is wired.

export type ClientType =
  | "Individual"
  | "Proprietorship"
  | "Partnership"
  | "LLP"
  | "Pvt Ltd"
  | "Public Ltd"
  | "HUF"
  | "Trust";
export type Status = "Active" | "Inactive";

export interface ClientDocument {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  sizeKb: number;
}

export interface Client {
  id: string;
  clientType: ClientType;
  frequency?: "Monthly" | "Quarterly" | "Yearly";
  name: string;
  firmName?: string;
  gstin?: string;
  pan: string;
  email: string;
  mobile: string;
  city: string;
  state: string;
  assignedTo: string;
  status: Status;
  createdAt: string;
  documents?: ClientDocument[];
  services?: ClientServiceAssignment[];
}

export interface ClientServiceAssignment {
  id: string;
  service: string;
  notes?: string;
}

export const clients: Client[] = [
  {
    id: "CL-1001",
    clientType: "Pvt Ltd",
    frequency: "Monthly",
    name: "Rohan Mehta",
    firmName: "Mehta Textiles Pvt Ltd",
    gstin: "27AABCM1234R1Z5",
    pan: "AABCM1234R",
    email: "rohan@mehtatextiles.in",
    mobile: "9820011223",
    city: "Mumbai",
    state: "Maharashtra",
    assignedTo: "Priya Shah",
    status: "Active",
    createdAt: "2025-04-12",
    documents: [
      {
        id: "DOC-1001",
        name: "gst-cert-mehta.pdf",
        type: "GST Certificate",
        uploadedAt: "2025-04-12",
        sizeKb: 412,
      },
      {
        id: "DOC-1002",
        name: "pan-mehta.jpg",
        type: "PAN Card",
        uploadedAt: "2025-04-12",
        sizeKb: 188,
      },
    ],
    services: [
      { id: "SRV-1001", service: "GST Return Filing (GSTR-1 + 3B)", notes: "Monthly compliance" },
      { id: "SRV-1002", service: "ROC Annual Filing", notes: "Annual statutory filing" },
    ],
  },
  {
    id: "CL-1002",
    clientType: "LLP",
    frequency: "Quarterly",
    name: "Anita Verma",
    firmName: "Verma & Co LLP",
    gstin: "07AABFV5678P1ZK",
    pan: "AABFV5678P",
    email: "anita@vermaco.in",
    mobile: "9810022334",
    city: "New Delhi",
    state: "Delhi",
    assignedTo: "Karan Iyer",
    status: "Active",
    createdAt: "2025-05-03",
    documents: [
      {
        id: "DOC-1003",
        name: "llp-deed-verma.pdf",
        type: "LLP Deed",
        uploadedAt: "2025-05-03",
        sizeKb: 936,
      },
    ],
    services: [{ id: "SRV-1003", service: "TDS Return Filing", notes: "Quarterly returns" }],
  },
  {
    id: "CL-1003",
    clientType: "Individual",
    frequency: "Yearly",
    name: "Suresh Patel",
    pan: "BNZPP4321K",
    email: "suresh.patel@gmail.com",
    mobile: "9979011122",
    city: "Ahmedabad",
    state: "Gujarat",
    assignedTo: "Priya Shah",
    status: "Active",
    createdAt: "2025-06-18",
  },
  {
    id: "CL-1004",
    clientType: "Proprietorship",
    frequency: "Monthly",
    name: "Kavita Joshi",
    firmName: "Joshi Consultancy",
    gstin: "29AAOPJ9012L1Z3",
    pan: "AAOPJ9012L",
    email: "kavita@joshiconsult.in",
    mobile: "9886011445",
    city: "Bengaluru",
    state: "Karnataka",
    assignedTo: "Neha Gupta",
    status: "Active",
    createdAt: "2025-07-22",
  },
  {
    id: "CL-1005",
    clientType: "Partnership",
    frequency: "Quarterly",
    name: "Arvind Rao",
    firmName: "Rao & Associates",
    gstin: "33AAGFR3344Q1Z9",
    pan: "AAGFR3344Q",
    email: "office@raoassociates.in",
    mobile: "9444011667",
    city: "Chennai",
    state: "Tamil Nadu",
    assignedTo: "Karan Iyer",
    status: "Inactive",
    createdAt: "2025-02-10",
  },
  {
    id: "CL-1006",
    clientType: "Pvt Ltd",
    frequency: "Monthly",
    name: "Deepika Singh",
    firmName: "Singh Logistics Pvt Ltd",
    gstin: "09AAECS6677M1Z2",
    pan: "AAECS6677M",
    email: "accounts@singhlog.in",
    mobile: "9760011889",
    city: "Lucknow",
    state: "Uttar Pradesh",
    assignedTo: "Neha Gupta",
    status: "Active",
    createdAt: "2026-01-04",
  },
];

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  gst: number;
  recurring: boolean;
  frequency?: "Monthly" | "Quarterly" | "Annually";
  status: Status;
}

export const services: Service[] = [
  {
    id: "SV-01",
    name: "GST Return Filing (GSTR-1 + 3B)",
    description: "Monthly GST returns including reconciliation",
    price: 2500,
    gst: 18,
    recurring: true,
    frequency: "Monthly",
    status: "Active",
  },
  {
    id: "SV-02",
    name: "TDS Return Filing",
    description: "Quarterly TDS return preparation and filing",
    price: 3500,
    gst: 18,
    recurring: true,
    frequency: "Quarterly",
    status: "Active",
  },
  {
    id: "SV-03",
    name: "Income Tax Return - Individual",
    description: "ITR-1/2/3 preparation and e-filing",
    price: 1500,
    gst: 18,
    recurring: true,
    frequency: "Annually",
    status: "Active",
  },
  {
    id: "SV-04",
    name: "Statutory Audit",
    description: "Companies Act audit & report",
    price: 75000,
    gst: 18,
    recurring: true,
    frequency: "Annually",
    status: "Active",
  },
  {
    id: "SV-05",
    name: "ROC Annual Filing",
    description: "AOC-4, MGT-7 filings",
    price: 8000,
    gst: 18,
    recurring: true,
    frequency: "Annually",
    status: "Active",
  },
  {
    id: "SV-06",
    name: "Company Incorporation",
    description: "Pvt Ltd incorporation including DSC, DIN, name approval",
    price: 18000,
    gst: 18,
    recurring: false,
    status: "Active",
  },
  {
    id: "SV-07",
    name: "Payroll Processing",
    description: "Monthly payroll, payslips, PF/ESI",
    price: 5000,
    gst: 18,
    recurring: true,
    frequency: "Monthly",
    status: "Active",
  },
  {
    id: "SV-08",
    name: "Tax Advisory & Consultancy",
    description: "Per-hour advisory engagements",
    price: 2000,
    gst: 18,
    recurring: false,
    status: "Active",
  },
];

export interface QuotationItem {
  service: string;
  qty: number;
  rate: number;
  gst: number;
}
export interface Quotation {
  id: string;
  client: string;
  date: string;
  validTill: string;
  items: QuotationItem[];
  total: number;
  status: "Draft" | "Sent" | "Approved" | "Rejected" | "Expired";
}
export const quotations: Quotation[] = [
  {
    id: "QT-2026-001",
    client: "Mehta Textiles Pvt Ltd",
    date: "2026-04-02",
    validTill: "2026-04-30",
    items: [{ service: "Statutory Audit", qty: 1, rate: 75000, gst: 18 }],
    total: 88500,
    status: "Approved",
  },
  {
    id: "QT-2026-002",
    client: "Verma & Co LLP",
    date: "2026-04-08",
    validTill: "2026-05-08",
    items: [
      { service: "GST Filing", qty: 12, rate: 2500, gst: 18 },
      { service: "TDS Filing", qty: 4, rate: 3500, gst: 18 },
    ],
    total: 51920,
    status: "Sent",
  },
  {
    id: "QT-2026-003",
    client: "Joshi Consultancy",
    date: "2026-04-15",
    validTill: "2026-05-15",
    items: [{ service: "ROC Annual Filing", qty: 1, rate: 8000, gst: 18 }],
    total: 9440,
    status: "Draft",
  },
  {
    id: "QT-2026-004",
    client: "Singh Logistics Pvt Ltd",
    date: "2026-03-25",
    validTill: "2026-04-25",
    items: [{ service: "Payroll Processing", qty: 12, rate: 5000, gst: 18 }],
    total: 70800,
    status: "Approved",
  },
  {
    id: "QT-2026-005",
    client: "Rao & Associates",
    date: "2026-02-10",
    validTill: "2026-03-10",
    items: [{ service: "Tax Advisory", qty: 10, rate: 2000, gst: 18 }],
    total: 23600,
    status: "Expired",
  },
];

export interface Invoice {
  id: string;
  date: string;
  dueDate: string;
  client: string;
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  paid: number;
  status: "Paid" | "Partial" | "Unpaid" | "Overdue";
  pdfDataUrl?: string;
}
export const invoices: Invoice[] = [
  {
    id: "INV-2026-0001",
    date: "2026-04-05",
    dueDate: "2026-04-20",
    client: "Mehta Textiles Pvt Ltd",
    subtotal: 75000,
    cgst: 6750,
    sgst: 6750,
    igst: 0,
    total: 88500,
    paid: 88500,
    status: "Paid",
  },
  {
    id: "INV-2026-0002",
    date: "2026-04-10",
    dueDate: "2026-04-25",
    client: "Verma & Co LLP",
    subtotal: 30000,
    cgst: 0,
    sgst: 0,
    igst: 5400,
    total: 35400,
    paid: 20000,
    status: "Partial",
  },
  {
    id: "INV-2026-0003",
    date: "2026-04-12",
    dueDate: "2026-04-27",
    client: "Joshi Consultancy",
    subtotal: 8000,
    cgst: 720,
    sgst: 720,
    igst: 0,
    total: 9440,
    paid: 0,
    status: "Unpaid",
  },
  {
    id: "INV-2026-0004",
    date: "2026-03-15",
    dueDate: "2026-03-30",
    client: "Singh Logistics Pvt Ltd",
    subtotal: 60000,
    cgst: 0,
    sgst: 0,
    igst: 10800,
    total: 70800,
    paid: 0,
    status: "Overdue",
  },
  {
    id: "INV-2026-0005",
    date: "2026-04-18",
    dueDate: "2026-05-03",
    client: "Rao & Associates",
    subtotal: 20000,
    cgst: 0,
    sgst: 0,
    igst: 3600,
    total: 23600,
    paid: 23600,
    status: "Paid",
  },
  {
    id: "INV-2026-0006",
    date: "2026-04-22",
    dueDate: "2026-05-07",
    client: "Mehta Textiles Pvt Ltd",
    subtotal: 30000,
    cgst: 2700,
    sgst: 2700,
    igst: 0,
    total: 35400,
    paid: 10000,
    status: "Partial",
  },
];

export interface Payment {
  id: string;
  invoiceId: string;
  client: string;
  amount: number;
  date: string;
  mode: "Bank Transfer" | "UPI" | "Cheque" | "Cash" | "Card";
  reference: string;
  bank?: string;
}
export const payments: Payment[] = [
  {
    id: "PMT-0001",
    invoiceId: "INV-2026-0001",
    client: "Mehta Textiles Pvt Ltd",
    amount: 88500,
    date: "2026-04-18",
    mode: "Bank Transfer",
    reference: "UTR8821AB",
    bank: "HDFC Bank",
  },
  {
    id: "PMT-0002",
    invoiceId: "INV-2026-0002",
    client: "Verma & Co LLP",
    amount: 20000,
    date: "2026-04-22",
    mode: "UPI",
    reference: "9920331122",
    bank: "ICICI Bank",
  },
  {
    id: "PMT-0003",
    invoiceId: "INV-2026-0005",
    client: "Rao & Associates",
    amount: 23600,
    date: "2026-04-25",
    mode: "Cheque",
    reference: "CHQ-100345",
    bank: "Axis Bank",
  },
  {
    id: "PMT-0004",
    invoiceId: "INV-2026-0006",
    client: "Mehta Textiles Pvt Ltd",
    amount: 10000,
    date: "2026-04-28",
    mode: "UPI",
    reference: "9920441199",
    bank: "HDFC Bank",
  },
];

export interface BankAccount {
  id: string;
  bankName: string;
  holder: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  upi?: string;
  primary: boolean;
}
export const bankAccounts: BankAccount[] = [
  {
    id: "BA-01",
    bankName: "HDFC Bank",
    holder: "Sharma & Associates",
    accountNumber: "50100123456789",
    ifsc: "HDFC0001234",
    branch: "Andheri East, Mumbai",
    upi: "sharmaca@hdfc",
    primary: true,
  },
  {
    id: "BA-02",
    bankName: "ICICI Bank",
    holder: "Sharma & Associates",
    accountNumber: "001405001234",
    ifsc: "ICIC0000014",
    branch: "Connaught Place, Delhi",
    upi: "sharmaca@icici",
    primary: false,
  },
];

export interface Compliance {
  id: string;
  client: string;
  type: "GSTR-1" | "GSTR-3B" | "GSTR-9" | "ITR" | "TDS" | "ROC AOC-4" | "ROC MGT-7";
  period: string;
  dueDate: string;
  status: "Pending" | "Filed" | "Overdue";
  ackNo?: string;
}
export const compliances: Compliance[] = [
  {
    id: "CM-001",
    client: "Mehta Textiles Pvt Ltd",
    type: "GSTR-1",
    period: "Apr 2026",
    dueDate: "2026-05-11",
    status: "Filed",
    ackNo: "AB220526X",
  },
  {
    id: "CM-002",
    client: "Mehta Textiles Pvt Ltd",
    type: "GSTR-3B",
    period: "Apr 2026",
    dueDate: "2026-05-20",
    status: "Pending",
  },
  {
    id: "CM-003",
    client: "Verma & Co LLP",
    type: "GSTR-1",
    period: "Apr 2026",
    dueDate: "2026-05-11",
    status: "Pending",
  },
  {
    id: "CM-004",
    client: "Singh Logistics Pvt Ltd",
    type: "TDS",
    period: "Q4 FY25-26",
    dueDate: "2026-05-31",
    status: "Pending",
  },
  {
    id: "CM-005",
    client: "Rao & Associates",
    type: "ROC AOC-4",
    period: "FY24-25",
    dueDate: "2025-10-30",
    status: "Overdue",
  },
  {
    id: "CM-006",
    client: "Joshi Consultancy",
    type: "ITR",
    period: "AY 25-26",
    dueDate: "2025-07-31",
    status: "Filed",
    ackNo: "ITR2025JC0098",
  },
];

export interface Task {
  id: string;
  title: string;
  client: string;
  assignee: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  deadline: string;
  status: "Todo" | "In Progress" | "Review" | "Done";
}
export const tasks: Task[] = [
  {
    id: "TK-001",
    title: "Prepare GSTR-3B working - April",
    client: "Mehta Textiles Pvt Ltd",
    assignee: "Priya Shah",
    priority: "High",
    deadline: "2026-05-18",
    status: "In Progress",
  },
  {
    id: "TK-002",
    title: "Collect bank statements",
    client: "Verma & Co LLP",
    assignee: "Karan Iyer",
    priority: "Medium",
    deadline: "2026-05-12",
    status: "Todo",
  },
  {
    id: "TK-003",
    title: "Audit fieldwork - day 2",
    client: "Singh Logistics Pvt Ltd",
    assignee: "Neha Gupta",
    priority: "Urgent",
    deadline: "2026-05-10",
    status: "Review",
  },
  {
    id: "TK-004",
    title: "ITR draft review",
    client: "Suresh Patel",
    assignee: "Priya Shah",
    priority: "Low",
    deadline: "2026-05-25",
    status: "Done",
  },
  {
    id: "TK-005",
    title: "ROC filing prep",
    client: "Rao & Associates",
    assignee: "Karan Iyer",
    priority: "High",
    deadline: "2026-05-15",
    status: "Todo",
  },
  {
    id: "TK-006",
    title: "Payroll - April run",
    client: "Singh Logistics Pvt Ltd",
    assignee: "Neha Gupta",
    priority: "Medium",
    deadline: "2026-05-07",
    status: "Done",
  },
];

export interface User {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "CA Partner" | "Accountant" | "Auditor" | "Staff" | "Client Portal";
  status: Status;
  lastLogin: string;
  clientId?: string;
}
export const users: User[] = [
  {
    id: "U-01",
    name: "Rajesh Sharma",
    email: "rajesh@sharmaca.in",
    role: "Super Admin",
    status: "Active",
    lastLogin: "2026-05-14 09:12",
  },
  {
    id: "U-02",
    name: "Priya Shah",
    email: "priya@sharmaca.in",
    role: "CA Partner",
    status: "Active",
    lastLogin: "2026-05-14 08:40",
  },
  {
    id: "U-03",
    name: "Karan Iyer",
    email: "karan@sharmaca.in",
    role: "Accountant",
    status: "Active",
    lastLogin: "2026-05-13 18:55",
  },
  {
    id: "U-04",
    name: "Neha Gupta",
    email: "neha@sharmaca.in",
    role: "Auditor",
    status: "Active",
    lastLogin: "2026-05-14 07:30",
  },
  {
    id: "U-05",
    name: "Amit Kulkarni",
    email: "amit@sharmaca.in",
    role: "Staff",
    status: "Inactive",
    lastLogin: "2026-04-22 11:02",
  },
];

export interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "info" | "warning" | "success" | "danger";
}
export const notifications: Notification[] = [
  {
    id: "N-01",
    title: "GSTR-3B due in 6 days",
    description: "Mehta Textiles Pvt Ltd · Period Apr 2026",
    time: "2h ago",
    type: "warning",
  },
  {
    id: "N-02",
    title: "Invoice INV-2026-0004 overdue",
    description: "Singh Logistics · ₹70,800 outstanding for 45 days",
    time: "5h ago",
    type: "danger",
  },
  {
    id: "N-03",
    title: "Payment received",
    description: "₹10,000 from Mehta Textiles via UPI",
    time: "Yesterday",
    type: "success",
  },
  {
    id: "N-04",
    title: "DSC expiring soon",
    description: "Verma & Co LLP - expires 2026-06-12",
    time: "2d ago",
    type: "warning",
  },
  {
    id: "N-05",
    title: "New client onboarded",
    description: "Deepika Singh - Singh Logistics Pvt Ltd",
    time: "3d ago",
    type: "info",
  },
];

export interface DocItem {
  id: string;
  client: string;
  type: string;
  fileName: string;
  uploadedBy: string;
  uploadedAt: string;
  expiryDate?: string;
  sizeKb: number;
}
export const documents: DocItem[] = [
  {
    id: "D-001",
    client: "Mehta Textiles Pvt Ltd",
    type: "GST Certificate",
    fileName: "gst_cert_mehta.pdf",
    uploadedBy: "Priya Shah",
    uploadedAt: "2026-04-02",
    sizeKb: 412,
  },
  {
    id: "D-002",
    client: "Verma & Co LLP",
    type: "PAN Card",
    fileName: "pan_verma.jpg",
    uploadedBy: "Karan Iyer",
    uploadedAt: "2026-04-04",
    sizeKb: 188,
  },
  {
    id: "D-003",
    client: "Singh Logistics Pvt Ltd",
    type: "MOA/AOA",
    fileName: "moa_aoa_singh.pdf",
    uploadedBy: "Neha Gupta",
    uploadedAt: "2026-03-18",
    sizeKb: 1840,
  },
  {
    id: "D-004",
    client: "Joshi Consultancy",
    type: "Bank Proof",
    fileName: "bank_joshi.pdf",
    uploadedBy: "Priya Shah",
    uploadedAt: "2026-04-12",
    sizeKb: 256,
  },
  {
    id: "D-005",
    client: "Rao & Associates",
    type: "Audit Files",
    fileName: "audit_rao_fy25.zip",
    uploadedBy: "Neha Gupta",
    uploadedAt: "2026-02-22",
    expiryDate: "2027-02-22",
    sizeKb: 5120,
  },
];

// Dashboard chart data
export const revenueYearlyData = [
  { period: "FY 2024-25", revenue: 3250000, collected: 3050000 },
  { period: "FY 2025-26", revenue: 3670000, collected: 3410000 },
  { period: "FY 2026-27", revenue: 4180000, collected: 3835000 },
];

export const revenueMonthlyData = [
  { period: "Apr", revenue: 285000, collected: 240000 },
  { period: "May", revenue: 312000, collected: 290000 },
  { period: "Jun", revenue: 328000, collected: 300000 },
  { period: "Jul", revenue: 365000, collected: 330000 },
  { period: "Aug", revenue: 298000, collected: 285000 },
  { period: "Sep", revenue: 412000, collected: 380000 },
  { period: "Oct", revenue: 378000, collected: 352000 },
  { period: "Nov", revenue: 401000, collected: 390000 },
  { period: "Dec", revenue: 389000, collected: 372000 },
  { period: "Jan", revenue: 365000, collected: 340000 },
  { period: "Feb", revenue: 298000, collected: 275000 },
  { period: "Mar", revenue: 458000, collected: 395000 },
];

export const revenueData = revenueMonthlyData;

export const pendingYearlyData = [
  { period: "FY 2024-25", pending: 180000 },
  { period: "FY 2025-26", pending: 142500 },
  { period: "FY 2026-27", pending: 106240 },
];

export const pendingMonthlyData = [
  { period: "Apr", pending: 124500 },
  { period: "May", pending: 118000 },
  { period: "Jun", pending: 113200 },
  { period: "Jul", pending: 108400 },
  { period: "Aug", pending: 107800 },
  { period: "Sep", pending: 112650 },
  { period: "Oct", pending: 104200 },
  { period: "Nov", pending: 99800 },
  { period: "Dec", pending: 93400 },
  { period: "Jan", pending: 88750 },
  { period: "Feb", pending: 86200 },
  { period: "Mar", pending: 106240 },
];

export const filingStatusData = [
  { name: "Filed", value: 78 },
  { name: "Pending", value: 22 },
];

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
