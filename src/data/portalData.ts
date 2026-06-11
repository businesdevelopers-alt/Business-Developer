import { PortalUser, PortalInvoice, PortalMessage, PortalNotification, PortalFile, Order } from "../types";

// Seed default accounts
export const DEFAULT_USERS: PortalUser[] = [
  {
    id: "user_client_1",
    fullName: "عبد الرحمن الراجحي",
    companyName: "مجموعة الراجحي للاستثمار",
    phone: "+966555123456",
    email: "demo@client.com",
    password: "demo", // Plain or simple matching for evaluators
    clientType: "corporate",
    taxNumber: "300012345600003",
    commercialRegistration: "1010123456",
    city: "الرياض",
    address: "طريق الملك فهد، حي الصحافة",
    businessType: "الاستثمار وتطوير الأعمال",
    role: "client",
    createdAt: "2026-06-01T12:00:00Z"
  },
  {
    id: "user_admin_1",
    fullName: "م. فيصل المطيري",
    email: "demo@admin.com",
    password: "demo",
    phone: "+966501112222",
    clientType: "individual",
    role: "admin",
    createdAt: "2026-06-01T12:00:00Z"
  },
  {
    id: "user_staff_1",
    fullName: "أحمد الشمري",
    email: "demo@staff.com",
    password: "demo",
    phone: "+966503334444",
    clientType: "individual",
    role: "staff",
    createdAt: "2026-06-02T09:00:00Z"
  }
];

// Seed default invoices
export const DEFAULT_INVOICES: PortalInvoice[] = [
  {
    id: "inv_1",
    invoiceNumber: "INV-2026-001",
    orderId: "ord_1",
    orderNumber: "BD-2026-1021",
    dateIssued: "2026-06-09T14:30:00Z",
    subtotal: 7500,
    vatAmount: 1125,
    totalAmount: 8625,
    status: "paid"
  },
  {
    id: "inv_2",
    invoiceNumber: "INV-2026-002",
    orderId: "ord_2",
    orderNumber: "BD-2026-1033",
    dateIssued: "2026-06-10T08:15:00Z",
    subtotal: 32000,
    vatAmount: 4800,
    totalAmount: 36800,
    status: "pending_verification",
    bankTransferReceipt: "receipt_rajhi_36800.pdf"
  }
];

// Seed chat messages
export const DEFAULT_MESSAGES: PortalMessage[] = [
  {
    id: "msg_1",
    orderId: "ord_1",
    senderId: "user_admin_1",
    senderName: "م. فيصل المطيري",
    senderRole: "admin",
    text: "مرحباً بك سليمان، تم تفعيل الخدمة والبدء بتصميم الواجهات السلكية على Figma ونحن فرحون بالعمل معك.",
    createdAt: "2026-06-09T15:00:00Z"
  },
  {
    id: "msg_2",
    orderId: "ord_1",
    senderId: "user_client_1",
    senderName: "سليمان بن عبد العزيز",
    senderRole: "client",
    text: "شكرًا أستاذ فيصل، أرجو التركيز على طابع الهوية الفاخرة باللون الكحلي الداكن والذهبي الخفيف.",
    createdAt: "2026-06-09T16:30:00Z"
  },
  {
    id: "msg_3",
    orderId: "ord_1",
    senderId: "user_staff_1",
    senderName: "أحمد الشمري",
    senderRole: "staff",
    text: "تم إرفاق النماذج الأولية على Figma، يرجى استعراضها وإبداء ملاحظاتكم الكريمة.",
    createdAt: "2026-06-10T09:12:00Z"
  }
];

// Seed customer files
export const DEFAULT_FILES: PortalFile[] = [
  {
    id: "file_1",
    orderId: "ord_1",
    name: "مخطط_العلامة_التجارية.pdf",
    size: "4.2 MB",
    uploadedBy: "client",
    type: "uploader",
    createdAt: "2026-06-09T14:31:00Z"
  },
  {
    id: "file_2",
    orderId: "ord_1",
    name: "Figma_UI_UX_v1.0.fig",
    size: "12.8 MB",
    uploadedBy: "staff",
    type: "deliverable",
    createdAt: "2026-06-10T09:10:00Z"
  }
];

// Seed system notifications
export const DEFAULT_PORTAL_NOTIFICATIONS: PortalNotification[] = [
  {
    id: "notif_1",
    userId: "user_client_1",
    text: "تم تفعيل حزمة الخدمة والبدء بالتنفيذ لطلبك رقم BD-2026-1021",
    textEn: "Service execution active for request BD-2026-1021",
    type: "status_changed",
    isRead: false,
    createdAt: "2026-06-09T15:05:00Z"
  },
  {
    id: "notif_2",
    userId: "user_client_1",
    text: "أصدر المدير المالي فاتورة جديدة رقم INV-2026-002 للطلب قيد المراجعة.",
    textEn: "New Sales Invoice INV-2026-002 has been issued.",
    type: "invoice_issued",
    isRead: false,
    createdAt: "2026-06-10T08:20:00Z"
  }
];

export function initializePortalDB() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem("bd_users")) {
    localStorage.setItem("bd_users", JSON.stringify(DEFAULT_USERS));
  }
  if (!localStorage.getItem("bd_invoices")) {
    localStorage.setItem("bd_invoices", JSON.stringify(DEFAULT_INVOICES));
  }
  if (!localStorage.getItem("bd_messages")) {
    localStorage.setItem("bd_messages", JSON.stringify(DEFAULT_MESSAGES));
  }
  if (!localStorage.getItem("bd_files")) {
    localStorage.setItem("bd_files", JSON.stringify(DEFAULT_FILES));
  }
  if (!localStorage.getItem("bd_portal_notifications")) {
    localStorage.setItem("bd_portal_notifications", JSON.stringify(DEFAULT_PORTAL_NOTIFICATIONS));
  }
}
