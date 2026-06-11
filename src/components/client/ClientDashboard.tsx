import React, { useState, useEffect } from "react";
import { 
  Home, FileText, ShoppingBag, Landmark, Coins, FileText as FileIcon, 
  MessageSquare, Bell, User, Settings as SettingsIcon, LogOut, Plus, 
  ArrowLeft, Download, Upload, ChevronRight, CheckCircle, Clock, AlertTriangle, 
  XCircle, Send, Check, Paperclip, ShieldAlert, Award
} from "lucide-react";
import { PortalUser, Order, PortalInvoice, PortalMessage, PortalNotification, PortalFile, Service, Package, ClientType } from "../../types";
import { getFromDB, saveToDB } from "../../data/defaultData";
import { DEFAULT_SERVICES, DEFAULT_PACKAGES } from "../../data/defaultData";

interface ClientDashboardProps {
  currentUser: PortalUser;
  setCurrentUser: (user: PortalUser | null) => void;
  lang: "ar" | "en";
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  services: Service[];
  packages: Package[];
  setCurrentPage: (page: string) => void;
}

type ClientTab = 
  | "dashboard" 
  | "profile" 
  | "orders" 
  | "order-detail" 
  | "new-order" 
  | "quotation-new" 
  | "invoices" 
  | "files" 
  | "notifications" 
  | "settings";

export default function ClientDashboard({
  currentUser,
  setCurrentUser,
  lang,
  orders,
  setOrders,
  services,
  packages,
  setCurrentPage
}: ClientDashboardProps) {
  const isRTL = lang === "ar";
  const [activeTab, setActiveTab] = useState<ClientTab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Portal States loaded from localStorage
  const [portalInvoices, setPortalInvoices] = useState<PortalInvoice[]>([]);
  const [portalMessages, setPortalMessages] = useState<PortalMessage[]>([]);
  const [portalFiles, setPortalFiles] = useState<PortalFile[]>([]);
  const [portalNotifs, setPortalNotifs] = useState<PortalNotification[]>([]);
  
  // Action specifics
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatAttachment, setChatAttachment] = useState<string>("");
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // New Order Form states
  const [newOrderServiceId, setNewOrderServiceId] = useState("");
  const [newOrderPkgId, setNewOrderPkgId] = useState("custom");
  const [newOrderDescr, setNewOrderDescr] = useState("");
  const [newOrderBudget, setNewOrderBudget] = useState("");
  const [newOrderDuration, setNewOrderDuration] = useState("");
  const [newOrderAttachmentName, setNewOrderAttachmentName] = useState("");
  const [newOrderContact, setNewOrderContact] = useState("whatsapp");

  // Custom Quote specific form states
  const [quoteServiceType, setQuoteServiceType] = useState("");
  const [quoteDescr, setQuoteDescr] = useState("");
  const [quoteSLA, setQuoteSLA] = useState("");
  const [quoteHasDocuments, setQuoteHasDocuments] = useState(false);
  const [quoteBudget, setQuoteBudget] = useState("");
  const [quoteDeadline, setQuoteDeadline] = useState("");
  const [quoteAttachmentName, setQuoteAttachmentName] = useState("");

  // Bank Transfer simulator inputs
  const [payInvoiceId, setPayInvoiceId] = useState<string | null>(null);
  const [payReceiptName, setPayReceiptName] = useState("");

  // User Profile fields editable state
  const [profileForm, setProfileForm] = useState<PortalUser>({ ...currentUser });

  // Simulate alert feedback
  const triggerAlert = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // Load datasets relative to client email
  useEffect(() => {
    // Invoices
    const storedInvs = getFromDB<PortalInvoice[]>("bd_invoices", []);
    setPortalInvoices(storedInvs);

    // Messages
    const storedMsgs = getFromDB<PortalMessage[]>("bd_messages", []);
    setPortalMessages(storedMsgs);

    // Files
    const storedFiles = getFromDB<PortalFile[]>("bd_files", []);
    setPortalFiles(storedFiles);

    // Notifications
    const storedNotifs = getFromDB<PortalNotification[]>("bd_portal_notifications", []);
    setPortalNotifs(storedNotifs);
  }, []);

  // Filter lists tailored to logged in client metrics
  const clientOrders = orders.filter(
    o => o.email.toLowerCase() === currentUser.email.toLowerCase()
  );

  const clientInvoices = portalInvoices.filter(
    inv => clientOrders.some(o => o.orderNumber === inv.orderNumber)
  );

  const unreadCount = portalNotifs.filter(n => n.userId === currentUser.id && !n.isRead).length;

  const activeOrder = clientOrders.find(o => o.id === selectedOrderId);
  const activeOrderMessages = portalMessages.filter(m => m.orderId === selectedOrderId);
  const activeOrderFiles = portalFiles.filter(f => f.orderId === selectedOrderId);

  // Counts for main stats widget
  const countTotal = clientOrders.length;
  const countNew = clientOrders.filter(o => o.status === "new").length;
  const countProgress = clientOrders.filter(o => o.status === "in_progress").length;
  const countCompleted = clientOrders.filter(o => o.status === "completed").length;

  // 1. Send chat message inside the order context
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() && !chatAttachment) return;

    const newMsg: PortalMessage = {
      id: `msg_${Date.now()}`,
      orderId: selectedOrderId || "",
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderRole: "client",
      text: chatInput,
      attachmentName: chatAttachment || undefined,
      createdAt: new Date().toISOString()
    };

    const updatedMsgs = [...portalMessages, newMsg];
    setPortalMessages(updatedMsgs);
    saveToDB("bd_messages", updatedMsgs);

    // If attachment exist, register it in client files list
    if (chatAttachment) {
      const newFile: PortalFile = {
        id: `file_${Date.now()}`,
        orderId: selectedOrderId || "",
        name: chatAttachment,
        size: "1.5 MB",
        uploadedBy: "client",
        type: "uploader",
        createdAt: new Date().toISOString()
      };
      const updatedFiles = [...portalFiles, newFile];
      setPortalFiles(updatedFiles);
      saveToDB("bd_files", updatedFiles);
    }

    setChatInput("");
    setChatAttachment("");

    // Push dynamic feedback trigger
    triggerAlert(isRTL ? "تم إرسال استفسارك بنجاح لفريق المبيعات والدعم التقني." : "Communication uploaded to dev team.");
  };

  // 2. Client logs new order from workspace
  const handleClientSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrderServiceId) {
      alert(isRTL ? "يرجى تحديد الخدمة المطلوبة أولاً." : "Select service.");
      return;
    }

    const matchedService = services.find(s => s.id === newOrderServiceId) || services[0];
    const subtotal = matchedService.priceFrom;
    const vatRate = 15;
    const taxAmount = Math.round(subtotal * (vatRate / 100));
    const totalAmount = subtotal + taxAmount;

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderNum = `BD-${new Date().getFullYear()}-${randomNum}`;
    const orderId = `ord_${Date.now()}`;

    // Create order entry
    const newOrd: Order = {
      id: orderId,
      orderNumber: orderNum,
      customerName: currentUser.fullName,
      companyName: currentUser.companyName,
      phone: currentUser.phone,
      email: currentUser.email,
      serviceId: matchedService.id,
      serviceName: matchedService.name,
      packageName: newOrderPkgId === "custom" ? (isRTL ? "طلب مخصص" : "Custom Scope") : (packages.find(p => p.id === newOrderPkgId)?.name || "باقة"),
      requirementDescription: newOrderDescr,
      attachmentName: newOrderAttachmentName || undefined,
      paymentMethod: "bank_transfer",
      paymentStatus: "pending",
      status: "new",
      subtotal,
      taxAmount,
      totalAmount,
      createdAt: new Date().toISOString(),
      statusHistory: [
        { status: "new", timestamp: new Date().toISOString(), note: isRTL ? "تم إنشاء الطلب بشكل احترافي من بوابتك الاستشارية" : "Initialized from client workflow." }
      ]
    };

    const updatedOrders = [newOrd, ...orders];
    setOrders(updatedOrders);
    saveToDB("bd_orders", updatedOrders);

    // Create Invoice entry for this newly generated order
    const invoiceId = `inv_${Date.now()}`;
    const newInv: PortalInvoice = {
      id: invoiceId,
      invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(100+Math.random()*900)}`,
      orderId,
      orderNumber: orderNum,
      dateIssued: new Date().toISOString(),
      subtotal,
      vatAmount: taxAmount,
      totalAmount,
      status: "unpaid"
    };

    const updatedInvs = [newInv, ...portalInvoices];
    setPortalInvoices(updatedInvs);
    saveToDB("bd_invoices", updatedInvs);

    // Send Attachment if provided
    if (newOrderAttachmentName) {
      const newFile: PortalFile = {
        id: `file_${Date.now()}`,
        orderId,
        name: newOrderAttachmentName,
        size: "2.4 MB",
        uploadedBy: "client",
        type: "uploader",
        createdAt: new Date().toISOString()
      };
      const updatedFiles = [newFile, ...portalFiles];
      setPortalFiles(updatedFiles);
      saveToDB("bd_files", updatedFiles);
    }

    // Reset Form
    setNewOrderServiceId("");
    setNewOrderPkgId("custom");
    setNewOrderDescr("");
    setNewOrderBudget("");
    setNewOrderDuration("");
    setNewOrderAttachmentName("");
    
    // Alert & go to list
    triggerAlert(isRTL ? "تهانينا! تم إرسال طلبك بنجاح للأدمن بحالة (جديد)، وقمنا بإنشاء الفاتورة بانتظار التسوية." : "Custom order registered. Invoices issued.");
    setActiveTab("orders");
  };

  // 3. Client submits custom quotation request
  const handleClientSubmitQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteServiceType || !quoteDescr) {
      alert(isRTL ? "يرجى تعبئة الحقول الأساسية لوصف المشروع المطلوب." : "Fill core specifications.");
      return;
    }

    const orderNum = `RFQ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const orderId = `ord_${Date.now()}`;

    // Quotation registers as 'quote_request' paymentMethod and 'review' status order
    const newOrd: Order = {
      id: orderId,
      orderNumber: orderNum,
      customerName: currentUser.fullName,
      companyName: currentUser.companyName,
      phone: currentUser.phone,
      email: currentUser.email,
      serviceId: "custom_quote",
      serviceName: quoteServiceType,
      packageName: isRTL ? "خطاب تسعيرة ومقترح فني" : "RFP Quotation",
      requirementDescription: `نطاق المشروع: ${quoteDescr}\nالميزانية التقريبية: ${quoteBudget}\nتاريخ التسليم المطلوب: ${quoteDeadline}`,
      attachmentName: quoteAttachmentName || undefined,
      paymentMethod: "quote_request",
      paymentStatus: "pending",
      status: "review",
      subtotal: Number(quoteBudget) || 10000,
      taxAmount: Math.round((Number(quoteBudget) || 10000) * 0.15),
      totalAmount: Math.round((Number(quoteBudget) || 10000) * 1.15),
      createdAt: new Date().toISOString(),
      statusHistory: [
        { status: "review", timestamp: new Date().toISOString(), note: isRTL ? "تم استلام كراسة كراسة الشروط والمشروع، وجاري صياغة المقترح المالي والفني" : "RFP submitted. Drafting quotation." }
      ]
    };

    const updatedOrders = [newOrd, ...orders];
    setOrders(updatedOrders);
    saveToDB("bd_orders", updatedOrders);

    if (quoteAttachmentName) {
      const newFile: PortalFile = {
        id: `file_${Date.now()}`,
        orderId,
        name: quoteAttachmentName,
        size: "5.1 MB",
        uploadedBy: "client",
        type: "uploader",
        createdAt: new Date().toISOString()
      };
      const updatedFiles = [newFile, ...portalFiles];
      setPortalFiles(updatedFiles);
      saveToDB("bd_files", updatedFiles);
    }

    setQuoteServiceType("");
    setQuoteDescr("");
    setQuoteBudget("");
    setQuoteDeadline("");
    setQuoteAttachmentName("");

    // Back to dashboard
    triggerAlert(isRTL ? "تم تصنيف طلب عرض السعر بنجاح، فريق مبيعات كبار العملاء يراجع المقترح الآن." : "Quotation request compiled successfully.");
    setActiveTab("orders");
  };

  // 4. Save edits to personal client profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Merge updates into all registered users
    const users = getFromDB<PortalUser[]>("bd_users", []);
    const updatedUsers = users.map(u => u.id === currentUser.id ? { ...u, ...profileForm } : u);
    saveToDB("bd_users", updatedUsers);

    // Update active user state
    setCurrentUser({ ...currentUser, ...profileForm });
    triggerAlert(isRTL ? "تم حفظ وتحديث بيانات ملفك الشخصي بنجاح." : "Profile parameters saved.");
  };

  // 5. Simulate Bank Transfer Slip upload
  const handleVerifyBankPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payReceiptName) return;

    // Mutate invoice state
    const mutatedInvs = portalInvoices.map(inv => {
      if (inv.id === payInvoiceId) {
        return {
          ...inv,
          status: "pending_verification" as const,
          bankTransferReceipt: payReceiptName
        };
      }
      return inv;
    });

    setPortalInvoices(mutatedInvs);
    saveToDB("bd_invoices", mutatedInvs);

    // Update status in orders too if matching
    const targetInv = portalInvoices.find(inv => inv.id === payInvoiceId);
    if (targetInv) {
      const updatedOrders = orders.map(o => {
        if (o.orderNumber === targetInv.orderNumber) {
          return {
            ...o,
            status: "review" as const, // Put into review while manual bank checking continues
            statusHistory: [
              ...o.statusHistory,
              { status: "review", timestamp: new Date().toISOString(), note: isRTL ? "قام العميل برفع إيصال التحويل البنكي، وبانتظار التحقق من الإدارة" : "Bank receipt uploaded. Pending verification." }
            ]
          };
        }
        return o;
      });
      setOrders(updatedOrders);
      saveToDB("bd_orders", updatedOrders);
    }

    setPayReceiptName("");
    setPayInvoiceId(null);
    triggerAlert(isRTL ? "تم تسليم إيصال التحويل، سيقوم المدقق المالي باعتماد طلب الدفع وتفعيل المشروع فوراً." : "Bank slip processed. Status changed to under review.");
  };

  // Switch status formatting
  const translateBadgeColor = (status: Order["status"]) => {
    switch (status) {
      case "new": return "bg-blue-500/10 text-blue-600 border-blue-200/50";
      case "review": return "bg-amber-500/10 text-amber-600 border-amber-200/50";
      case "awaiting_payment": return "bg-indigo-500/10 text-indigo-600 border-indigo-200/50";
      case "in_progress": return "bg-teal-500/10 text-teal-600 border-teal-200/50";
      case "completed": return "bg-emerald-500/10 text-emerald-600 border-emerald-200/50";
      case "cancelled": return "bg-rose-500/10 text-rose-600 border-rose-200/50";
      default: return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const translateStatusText = (status: Order["status"]) => {
    if (!isRTL) return status.replace("_", " ");
    switch (status) {
      case "new": return "جديد";
      case "review": return "قيد المراجعة";
      case "awaiting_payment": return "بانتظار الدفع";
      case "in_progress": return "قيد التنفيذ";
      case "completed": return "مكتمل فنيًا";
      case "cancelled": return "ملغي";
      default: return status;
    }
  };

  const translateInvoiceStatus = (status: PortalInvoice["status"]) => {
    switch (status) {
      case "unpaid": return isRTL ? "غير مدفوع" : "unpaid";
      case "pending_verification": return isRTL ? "بانتظار التحقق" : "verifying";
      case "paid": return isRTL ? "مدفوع" : "settled";
      case "refunded": return isRTL ? "مسترد" : "refunded";
      case "cancelled": return isRTL ? "ملغي" : "cancelled";
      default: return status;
    }
  };

  return (
    <div id="client-portal-wrapper" className="min-h-[85vh] bg-slate-50 text-slate-800 flex flex-col md:flex-row shadow-sm selection:bg-indigo-200" style={{ direction: isRTL ? "rtl" : "ltr" }}>
      
      {/* Simulation Feedback Alert */}
      {feedbackMsg && (
        <div className="fixed bottom-6 left-6 z-50 bg-slate-900 text-white px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-2.5 border border-slate-800 animate-slideUp max-w-sm">
          <div className="h-5 w-5 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center shrink-0">
            <Check className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold leading-relaxed">{feedbackMsg}</span>
        </div>
      )}

      {/* MOBILE CLIENT BAR */}
      <div className="md:hidden w-full bg-white border-b border-slate-200 px-4 py-3.5 flex justify-between items-center bg-slate-100/30">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-indigo-650 rounded-xl text-white flex items-center justify-center font-bold">BD</div>
          <div>
            <h4 className="text-xs font-black text-slate-900">{currentUser.fullName}</h4>
            <span className="text-[10px] text-slate-400 capitalize">{currentUser.companyName || "Client"}</span>
          </div>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="px-3 py-1.5 bg-slate-200/80 rounded-lg text-xs font-bold hover:bg-slate-300"
        >
          {mobileMenuOpen ? (isRTL ? "إغلاق" : "Close") : (isRTL ? "القائمة" : "Menu")}
        </button>
      </div>

      {/* CLIENT SIDEBAR */}
      <aside className={`w-full md:w-72 bg-white border-l border-slate-200 p-6 flex flex-col justify-between shrink-0 md:block ${mobileMenuOpen ? "block" : "hidden md:block"}`}>
        <div className="space-y-8">
          
          {/* Top User Profile Panel Card */}
          <div className="text-right p-4.5 bg-slate-50 border border-slate-200/60 rounded-2xl flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-indigo-50 border border-indigo-200/30 flex items-center justify-center text-indigo-650 font-black text-md">
              {currentUser.fullName.charAt(0)}
            </div>
            <div className="truncate flex-1">
              <h3 className="font-extrabold text-slate-800 text-xs truncate">{currentUser.fullName}</h3>
              <p className="text-[10px] text-slate-500 truncate">{currentUser.companyName || (isRTL ? "حساب أفراد" : "Corporate Member")}</p>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-2">
            {isRTL ? "لوحة المتابعة للعميل" : "Portal Dashboard Menu"}
          </p>

          <nav className="space-y-1">
            {[
              { id: "dashboard", label: "الرئيسية للوحة", icon: Home },
              { id: "orders", label: "متابعة طلباتي", icon: FileText, badge: countTotal },
              { id: "new-order", label: "طلب خدمة جديدة", icon: Plus },
              { id: "quotation-new", label: "طلب عرض سعر", icon: Landmark },
              { id: "invoices", label: "الفواتير والمدفوعات", icon: Coins },
              { id: "files", label: "الملفات والمرفقات", icon: FileIcon },
              { id: "profile", label: "الملف الشخصي", icon: User },
              { id: "settings", label: "الإعدادات والأمان", icon: SettingsIcon }
            ].map((tab) => {
              const IconComp = tab.icon;
              const active = activeTab === tab.id || (tab.id === "orders" && activeTab === "order-detail");
              return (
                <button
                  key={tab.id}
                  id={`client-nav-btn-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id as ClientTab);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active 
                      ? "bg-indigo-50/80 text-indigo-650 border-r-3 border-indigo-600 font-bold shadow-sm shadow-indigo-100" 
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <IconComp className={`h-4 w-4 ${active ? "text-indigo-600" : "text-slate-400"}`} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge && tab.badge > 0 ? (
                    <span className="h-4.5 px-1.5 rounded-full bg-indigo-100 text-indigo-700 text-3xs font-black font-mono flex items-center justify-center">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout Bottom Trigger */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <button 
            onClick={() => {
              if (confirm(isRTL ? "تأكيد تسجيل الخروج من لوحة العميل؟" : "Log out from portal?")) {
                setCurrentUser(null);
                setCurrentPage("home");
              }
            }}
            className="w-full py-2.5 px-3.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>{isRTL ? "تسجيل الخروج الآمن" : "Secure Log Out"}</span>
          </button>
        </div>
      </aside>

      {/* PORTAL MAIN CONTENT VIEWPORT */}
      <main className="flex-1 bg-slate-50 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8 overflow-y-auto">
        
        {/* TOPBAR */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {activeTab === "dashboard" && (isRTL ? "مؤسسة مطوري الأعمال - لوحة العميل" : "Success Dashboard")}
              {activeTab === "profile" && (isRTL ? "الملف الشخصي للعميل" : "Personal Dossier")}
              {activeTab === "orders" && (isRTL ? "سجل طلباتي ومشاريعي" : "Your Orders & Subscriptions")}
              {activeTab === "order-detail" && (isRTL ? `تفاصيل الخدمة وحالة التنفيذ` : "Order Execution Tracking")}
              {activeTab === "new-order" && (isRTL ? "طلب خدمة أو حل برمجي جديد" : "Request New Digital Solutiom")}
              {activeTab === "quotation-new" && (isRTL ? "تقديم كراسة مشروع وتجهيز عرض أسعار" : "Submit Tender proposal")}
              {activeTab === "invoices" && (isRTL ? "الفواتير والمطالبات المالية" : "Invoices & Ledger")}
              {activeTab === "files" && (isRTL ? "أرشيف المستندات والملفات" : "File Repositories")}
              {activeTab === "settings" && (isRTL ? "إرشادات الأمان والتحقق" : "Creds & Settings")}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {activeTab === "dashboard" && (isRTL ? "متابعة حية للطلبات، عروض الأسعار المقترنة وتنزيل المخرجات الرسمية من مكان واحد." : "Liaison hub tracking operational specs & financials.")}
              {activeTab === "profile" && (isRTL ? "تحديث بيانات منشأتك لتظهر على الفواتير الضريبية وتراخيص المشاريع الصادرة." : "Update tax coordinates and corporate credentials.")}
              {activeTab === "orders" && (isRTL ? "جدول يحتوي على كافة المنظومات الاستشارية والمشاريع التقنية المفتوحة." : "View complete active system contracts.")}
              {activeTab === "order-detail" && (isRTL ? `متابعة المحادثات الثنائية مع مهندس المشروع وتنزيل شيفرات كود الخدمة.` : "Real time chat log with developer team & deliverables.")}
              {activeTab === "new-order" && (isRTL ? "تعبئة متطلبات السكوب والجهة وسيقوم مبيعات المشاريع باعتمادها فوراً." : "Populate deliverables scopes for instant validation.")}
              {activeTab === "quotation-new" && (isRTL ? "رفع تندر أو RFP وصياغة خطط الدعم والتقديرات المالية للشركات." : "Upload RFP drafts for custom bill computations.")}
              {activeTab === "invoices" && (isRTL ? "سداد الدفعات، تنزيل فواتير VAT بصيغة PDF ومطالعة عمليات الفوترة الحكومية." : "Process bank receipt checks.")}
              {activeTab === "files" && (isRTL ? "مستودع أمني يجمع الملفات التي قمت برفعها ومجلدات مخرجات التسليم النهائية." : "Handover files issued for your systems.")}
              {activeTab === "settings" && (isRTL ? "إدارة كلمة مرور حسابك، وتفعيل التحقق بخطوتين (OTP)." : "Adjust authentication metrics.")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveTab("new-order")}
              className="px-4 py-2 bg-gradient-to-r from-indigo-650 to-indigo-750 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/10 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>{isRTL ? "طلب خدمة جديدة" : "New Contract"}</span>
            </button>
          </div>
        </div>

        {/* 1. SECTION: DASHBOARD MAIN */}
        {activeTab === "dashboard" && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Simple Welcome Banner */}
            <div className="p-6 bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-3xl relative overflow-hidden shadow-xl shadow-indigo-100 text-right">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-700/20 via-transparent to-transparent opacity-90"></div>
              <div className="relative z-10 space-y-2">
                <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider bg-amber-400/10 px-2 py-0.5 rounded">{isRTL ? "لوحة SaaS حديثة" : "Modern SaaS Gateway"}</span>
                <h2 className="text-xl sm:text-2xl font-black">
                  {isRTL ? `مرحباً بك مجدداً، ${currentUser.fullName} 👋` : `Good day, ${currentUser.fullName}`}
                </h2>
                <p className="text-xs text-indigo-200/90 leading-relaxed max-w-xl">
                  {isRTL 
                    ? `مجموعتك الفاعلة لديها قيد المراجعة والاستعراض والتحليل لعدد (${countTotal}) مشاريع وأنظمة تحت التشغيل. استخدم الرابط السريع لبداية طلب استجابة أو استشارة جديدة.` 
                    : "Access rapid quotation calculations and download completed deliverables."
                  }
                </p>
              </div>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6">
              {[
                { label: "إجمالي طلباتي", val: countTotal, icon: FileText, color: "text-indigo-600 bg-indigo-50 border-indigo-100" },
                { label: "طلبات جديدة", val: countNew, icon: Clock, color: "text-blue-600 bg-blue-50 border-blue-100" },
                { label: "قيد التنفيذ والتدشين", val: countProgress, icon: AlertTriangle, color: "text-amber-600 bg-amber-50 border-amber-100" },
                { label: "مشاريع منتهية بنجاح", val: countCompleted, icon: CheckCircle, color: "text-emerald-600 bg-emerald-50 border-emerald-100" }
              ].map((metric, i) => {
                const IconComp = metric.icon;
                return (
                  <div key={i} className={`p-4.5 rounded-2xl border ${metric.color} text-right flex flex-col justify-between h-28`}>
                    <div className="flex justify-between items-center text-slate-500 font-bold text-3xs uppercase">
                      <span>{metric.label}</span>
                      <IconComp className="h-4.5 w-4.5 opacity-80" />
                    </div>
                    <strong className="text-2xl font-black tracking-tight block leading-none">{metric.val}</strong>
                  </div>
                );
              })}
            </div>

            {/* Recent Orders Overview Container & Actions Banner split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 columns: table */}
              <div className="lg:col-span-2 p-5 sm:p-6 bg-white border border-slate-200 rounded-3xl space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">{isRTL ? "آخر تحديثات طلباتي" : "Recent Orders Status"}</h3>
                  <button 
                    onClick={() => setActiveTab("orders")}
                    className="text-indigo-650 hover:underline text-[11px] font-bold"
                  >
                    {isRTL ? "عرض كافة الطلبات" : "See all"}
                  </button>
                </div>

                {clientOrders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold">
                          <th className="pb-2">{isRTL ? "رقم الطلب" : "ID"}</th>
                          <th className="pb-2">{isRTL ? "الخدمة المطلوبة" : "Service"}</th>
                          <th className="pb-2">{isRTL ? "الحالة" : "Status"}</th>
                          <th className="pb-2">{isRTL ? "تاريخ الطلب" : "Initiated"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {clientOrders.slice(0, 3).map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-2.5 font-mono font-bold text-slate-900">{item.orderNumber}</td>
                            <td className="py-2.5 truncate max-w-40 font-semibold text-slate-700">{item.serviceName}</td>
                            <td className="py-2.5">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${translateBadgeColor(item.status)}`}>
                                {translateStatusText(item.status)}
                              </span>
                            </td>
                            <td className="py-2.5 text-[10px] font-mono text-slate-400">{new Date(item.createdAt).toLocaleDateString(isRTL ? "ar-EG": "en-US")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-slate-400 text-xs">{isRTL ? "لا توجد أي طلبات نشطة مسجلة في حسابك حالياً." : "No active orders registered."}</p>
                    <button 
                      onClick={() => setActiveTab("new-order")}
                      className="mt-3 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-100"
                    >
                      {isRTL ? "اطلب خدمتك الأولى الآن" : "Add order"}
                    </button>
                  </div>
                )}
              </div>

              {/* Right column: actions card summary */}
              <div className="p-5 sm:p-6 bg-white border border-slate-200 rounded-3xl flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">{isRTL ? "دليل الفواتير المستحقة" : "Unpaid Demands"}</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {isRTL 
                      ? "يرجى تسوية المبالغ والودائع المستحقة عبر التحويل المصرفي ورفع إيصال الدفع لبدء التشغيل الفوري والترقي السحابي." 
                      : "Unsettled payments waiting for bank receipt upload checks."
                    }
                  </p>
                </div>

                {clientInvoices.filter(inv => inv.status === "unpaid").length > 0 ? (
                  <div className="space-y-3.5 mt-4">
                    {clientInvoices.filter(inv => inv.status === "unpaid").slice(0, 2).map((item) => (
                      <div key={item.id} className="p-3 bg-indigo-50/40 border border-indigo-100 rounded-xl flex items-center justify-between">
                        <div className="text-right">
                          <span className="text-[10px] font-mono text-slate-400 font-bold block">{item.invoiceNumber}</span>
                          <strong className="text-xs font-mono text-indigo-700 block">{item.totalAmount.toLocaleString()} ر.س</strong>
                        </div>
                        <button 
                          onClick={() => {
                            setPayInvoiceId(item.id);
                            setActiveTab("invoices");
                          }}
                          className="px-3 py-1.5 bg-indigo-600 font-bold text-white text-[10px] rounded-lg hover:bg-indigo-700 cursor-pointer"
                        >
                          {isRTL ? "رفع الإيصال" : "Upload Slip"}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-emerald-50 border border-emerald-150 rounded-xl text-center text-xs mt-4">
                    <span className="text-emerald-700 font-bold block">✔️ {isRTL ? "حسابك ماليًا مستقر وسليم" : "Perfect status."}</span>
                    <span className="text-[10px] text-slate-500 mt-1 block">{isRTL ? "لا توجد فواتير معلقة بانتظار الدفع." : "Perfect ledger."}</span>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* 2. SECTION: CLIENT PROFILE VIEW & EDIT */}
        {activeTab === "profile" && (
          <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 animate-fadeIn text-xs">
            
            <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
              <div className="h-11 w-11 bg-indigo-50 text-indigo-6500 border border-indigo-200/50 rounded-full flex items-center justify-center font-black">
                💡
              </div>
              <div className="text-right">
                <h3 className="font-extrabold text-slate-900 text-sm">{isRTL ? "بيانات وترخيص الحساب العضو" : "Regulatory Company Credentials"}</h3>
                <p className="text-[10px] text-slate-500">{isRTL ? "بيانات السجل التجاري والـ Tax ID لشركتك ستظهر فورًا على الفواتير الرسمية من المتجر." : "Update company registration details."}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-700">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "الاسم الكامل للعميل *" : "Client Full Name *"}</label>
                <input 
                  required
                  type="text" 
                  value={profileForm.fullName}
                  onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "اسم منشأتك / شركتك" : "Corporate Profile Name"}</label>
                <input 
                  type="text" 
                  value={profileForm.companyName || ""}
                  onChange={e => setProfileForm({ ...profileForm, companyName: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-700">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "رقم الجوال *" : "Phone Mobile *"}</label>
                <input 
                  required
                  type="text" 
                  value={profileForm.phone}
                  onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "البريد الإلكتروني للعمل *" : "Email Address *"}</label>
                <input 
                  required
                  disabled
                  type="email" 
                  value={profileForm.email}
                  className="w-full text-xs font-medium border border-slate-200/80 rounded-xl px-4 py-3 bg-slate-100 text-slate-400 focus:outline-none cursor-not-allowed font-mono"
                  title={isRTL ? "البريد الإلكتروني هو المعرف الأساسي ولا يمكن تغييره يدوياً." : "Primary email identifiers cannot be changed manually."}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-700 border-t border-slate-50 pt-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "الرقم الضريبي VAT ID (اختياري)" : "Tax Registration Code (VAT ID)"}</label>
                <input 
                  type="text" 
                  placeholder="3000xxxxxxxxxxx"
                  value={profileForm.taxNumber || ""}
                  onChange={e => setProfileForm({ ...profileForm, taxNumber: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "رقم السجل التجاري للشركة CR (اختياري)" : "Commercial Registration CR"}</label>
                <input 
                  type="text" 
                  placeholder="1010xxxxxx"
                  value={profileForm.commercialRegistration || ""}
                  onChange={e => setProfileForm({ ...profileForm, commercialRegistration: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-slate-700">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "المدينة" : "City"}</label>
                <input 
                  type="text" 
                  value={profileForm.city || ""}
                  onChange={e => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "العنوان الوطني وموقع الشركة" : "Physical/National Address"}</label>
                <input 
                  type="text" 
                  value={profileForm.address || ""}
                  onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-700">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "نوع النشاط التجاري" : "Business Domain"}</label>
                <input 
                  type="text" 
                  placeholder={isRTL ? "مثال: تقني، تجارة الكترونية" : "E-commerce, Tech etc."}
                  value={profileForm.businessType || ""}
                  onChange={e => setProfileForm({ ...profileForm, businessType: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "شعار الشركة (رابط صورة أو اسم)" : "Corporate Logo Icon"}</label>
                <input 
                  type="text" 
                  placeholder="https://company.com/logo.png"
                  value={profileForm.logoUrl || ""}
                  onChange={e => setProfileForm({ ...profileForm, logoUrl: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="px-6 py-3.5 bg-gradient-to-r from-indigo-650 to-indigo-750 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-600/10 cursor-pointer"
            >
              {isRTL ? "حفظ وتحديث ملفي الشخصي" : "Save changes"}
            </button>
          </form>
        )}

        {/* 3. SECTION: CLIENT ORDERS LEDGER */}
        {activeTab === "orders" && (
          <div className="p-5 sm:p-6 bg-white border border-slate-200 rounded-3xl space-y-6 animate-fadeIn text-xs">
            <h3 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-wider">{isRTL ? "جدول تتبع مشاريعك والتشغيل" : "Order Matrix Ledger"}</h3>

            {clientOrders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold">
                      <th className="pb-3 text-right">{isRTL ? "رقم الطلب" : "Order ID"}</th>
                      <th className="pb-3 text-right">{isRTL ? "الخدمة المطلوبة" : "Digital Service/System"}</th>
                      <th className="pb-3 text-right">{isRTL ? "الحزمة والمستويات" : "Billing Package"}</th>
                      <th className="pb-3 text-right">{isRTL ? "تاريخ الإنشاء" : "Date Issued"}</th>
                      <th className="pb-3 text-right">{isRTL ? "الحالة الفنية" : "Operational Status"}</th>
                      <th className="pb-3 text-right">{isRTL ? "القيمة" : "Capital"}</th>
                      <th className="pb-3 text-center">{isRTL ? "الإجراءات" : "Detail link"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clientOrders.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 font-mono font-bold text-slate-900">{item.orderNumber}</td>
                        <td className="py-4 font-semibold text-slate-800">{item.serviceName}</td>
                        <td className="py-4 font-medium text-slate-500">{item.packageName}</td>
                        <td className="py-4 text-slate-405 font-mono">{new Date(item.createdAt).toLocaleDateString(isRTL ? "ar-EG": "en-US")}</td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${translateBadgeColor(item.status)}`}>
                            {translateStatusText(item.status)}
                          </span>
                        </td>
                        <td className="py-4 font-mono font-black text-slate-900">{item.totalAmount.toLocaleString()} ر.س</td>
                        <td className="py-4 text-center">
                          <button 
                            onClick={() => {
                              setSelectedOrderId(item.id);
                              setActiveTab("order-detail");
                            }}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-650 font-extrabold rounded-lg transition-colors cursor-pointer flex items-center gap-1 mx-auto text-[10px]"
                          >
                            <span>{isRTL ? "استعراض" : "Open"}</span>
                            <ChevronRight className={`h-3 w-3 ${isRTL ? "rotate-180" : ""}`} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-16 space-y-4">
                <span className="text-4xl">🗂️</span>
                <p className="text-slate-400 text-xs font-semibold">{isRTL ? "لا توجد طلبات تشغيل حالية في هذا الحساب." : "No active data records in database."}</p>
                <button 
                  onClick={() => setActiveTab("new-order")}
                  className="px-4 py-2 bg-indigo-650 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
                >
                  {isRTL ? "اطلب خدمتك الأولى" : "Order service"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. SECTION: ORDER SPECIFIC DETAILED VIEW & SIMPLE CHAT ROOM */}
        {activeTab === "order-detail" && activeOrder && (
          <div className="space-y-6 animate-fadeIn text-xs">
            
            <button 
              onClick={() => setActiveTab("orders")}
              className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm w-fit"
            >
              <ArrowLeft className={`h-4 w-4 ${isRTL ? "" : "rotate-180"}`} />
              <span>{isRTL ? "الرجوع لسجل المشاريع" : "Back to ledger"}</span>
            </button>

            {/* Split screen: left detail parameters, right chat messages */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 grid items: Detailed technical specifications & attachments list */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Meta details card */}
                <div className="p-5 sm:p-6 bg-white border border-slate-200 rounded-3xl space-y-5 text-right">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] text-slate-450 font-bold block">{isRTL ? "مخطط مخرجات السكوب" : "Deliverables and stats"}</span>
                      <h3 className="font-extrabold text-slate-850 text-sm mt-0.5">{activeOrder.serviceName}</h3>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${translateBadgeColor(activeOrder.status)}`}>
                      {translateStatusText(activeOrder.status)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 text-slate-600 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">{isRTL ? "رقم الطلب" : "ID"}</span>
                      <strong className="text-slate-800 font-mono text-xs">{activeOrder.orderNumber}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">{isRTL ? "نوع التعاقد" : "Tier"}</span>
                      <strong className="text-slate-800 text-xs">{activeOrder.packageName}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">{isRTL ? "طريقة التحصيل" : "Billing Method"}</span>
                      <strong className="text-slate-800 text-xs">{activeOrder.paymentMethod === "bank_transfer" ? (isRTL ? "تحويل مصرفي" : "Bank Wire") : (isRTL ? "طلب تسعيرة" : "Quote Request")}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">{isRTL ? "موعد التسجيل" : "Date Issued"}</span>
                      <strong className="text-slate-800 font-mono text-xs">{new Date(activeOrder.createdAt).toLocaleDateString(isRTL ? "ar-EG": "en-US")}</strong>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100 text-slate-700">
                    <span className="text-[10px] text-slate-400 font-black block">{isRTL ? "توصيف ومستند نطاق العمل" : "Specifications requirement description"}</span>
                    <p className="bg-slate-50 p-4 rounded-xl border border-slate-250/20 leading-relaxed text-xs">
                      {activeOrder.requirementDescription || (isRTL ? "لم يتم سرد تفاصيل للتوصيف." : "No explicit features detail.")}
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-100 pt-4 font-semibold text-[11px] font-mono">
                    <div className="text-slate-450">
                      <span>{isRTL ? "القيمة الاجمالية الضريبية" : "VAT cumulative total"}:</span>
                      <strong className="text-slate-800 font-extrabold mr-1.5">{activeOrder.totalAmount.toLocaleString()} ر.س</strong>
                    </div>
                    <div>
                      <span className="text-slate-450">{isRTL ? "حالة الدفع" : "Ledger Status"}:</span>
                      <span className={`mr-1 px-2 py-0.5 rounded font-black ${activeOrder.paymentStatus === "paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        {activeOrder.paymentStatus === "paid" ? (isRTL ? "مدفوع بالكامل" : "paid") : (isRTL ? "بانتظار التحويل" : "pending")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delivered Files Card */}
                <div className="p-5 sm:p-6 bg-white border border-slate-200 rounded-3xl space-y-4">
                  <h3 className="text-xs font-black text-slate-800 border-b border-slate-100 pb-2 uppercase tracking-wider">{isRTL ? "الملفات والمسودات المرفقة للمشروع" : "Files linked to this contract"}</h3>
                  
                  {activeOrderFiles.length > 0 || activeOrder.attachmentName ? (
                    <div className="space-y-3">
                      {activeOrder.attachmentName && (
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <Paperclip className="h-4 w-4 text-slate-400 shrink-0" />
                            <span className="font-semibold text-slate-700 truncate max-w-50">{activeOrder.attachmentName}</span>
                          </div>
                          <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded">
                            {isRTL ? "ملف العميل العضو" : "Client RFP"}
                          </span>
                        </div>
                      )}
                      
                      {activeOrderFiles.map((fileObj) => (
                        <div key={fileObj.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <Paperclip className="h-4 w-4 text-slate-400 shrink-0" />
                            <div className="text-right">
                              <span className="font-semibold text-slate-700 block truncate max-w-50">{fileObj.name}</span>
                              <span className="text-[9px] text-slate-400 block font-mono">Date: {new Date(fileObj.createdAt).toLocaleDateString(isRTL ? "ar-EG" : "en-US")}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-black border px-2 py-0.5 rounded ${
                              fileObj.type === "deliverable" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-100/60 text-slate-500 border-slate-200"
                            }`}>
                              {fileObj.type === "deliverable" ? (isRTL ? "مخرجات تسليم" : "Deliverable") : (isRTL ? "مرفق عميل" : "Uploaded")}
                            </span>
                            <button 
                              onClick={() => alert(isRTL ? `محاكاة تنزيل ملف: ${fileObj.name}` : `Simulating download file: ${fileObj.name}`)}
                              className="p-1 px-2 hover:bg-slate-200 rounded text-slate-500 hover:text-indigo-650 transition-colors cursor-pointer"
                              title="Download"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 text-center py-6">{isRTL ? "لا توجد ملفات مرفقة لهذا المشروع المالي بعد." : "No uploaded files registered."}</p>
                  )}

                  {/* Manual file uploader */}
                  <div className="pt-4 border-t border-slate-100/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-2xs">
                    <span className="text-slate-500">{isRTL ? "هل ترغب بإلحاق مستندات إضافية لتوصيف المشروع؟" : "Add extra document blueprints?"}</span>
                    <button 
                      onClick={() => {
                        const testName = prompt(isRTL ? "اكتب اسم الملف الملحق للمحاكاة (مثال: الشروط_المالية.pdf)" : "File name to emulate:", "design_comments.docx");
                        if (!testName) return;
                        const fileId = `file_${Date.now()}`;
                        const newFileObj: PortalFile = {
                          id: fileId,
                          orderId: activeOrder.id,
                          name: testName,
                          size: "1.4 MB",
                          uploadedBy: "client",
                          type: "uploader",
                          createdAt: new Date().toISOString()
                        };
                        const updated = [newFileObj, ...portalFiles];
                        setPortalFiles(updated);
                        saveToDB("bd_files", updated);
                        triggerAlert(isRTL ? "تم إدراج المرفق المالي بنجاح." : "File uploaded.");
                      }}
                      className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-55 bg-white text-slate-700 font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 stroke-2" />
                      <span>{isRTL ? "رفع ملف إضافي للحساب" : "Upload File"}</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Right grid item: Simple Chat Box widget */}
              <div className="p-5 bg-white border border-slate-200 rounded-3xl flex flex-col justify-between h-[480px]">
                <div>
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 text-right">
                    <MessageSquare className="h-4.5 w-4.5 text-indigo-600" />
                    <div>
                      <h4 className="font-extrabold text-slate-900 leading-tight">{isRTL ? "شات مهندس المشروع" : "Project Liaison Desk"}</h4>
                      <span className="text-[9px] text-slate-450">{isRTL ? "استشارات وحلول مبيعات مطوري الأعمال" : "Communicate with business developers"}</span>
                    </div>
                  </div>

                  {/* Messages container list */}
                  <div className="h-[280px] p-1 overflow-y-auto mt-4 space-y-3 font-medium text-xs text-right">
                    {activeOrderMessages.length > 0 ? (
                      activeOrderMessages.map((msg) => {
                        const self = msg.senderId === currentUser.id;
                        return (
                          <div 
                            key={msg.id} 
                            className={`flex flex-col max-w-[85%] ${self ? "mr-auto text-left" : "ml-auto text-right"}`}
                          >
                            <span className="text-[9px] text-slate-450 mb-0.5 block">{msg.senderName} ({msg.senderRole})</span>
                            <div className={`p-3 rounded-2xl leading-relaxed text-[11px] ${
                              self 
                                ? "bg-indigo-650 text-white rounded-tl-none text-right" 
                                : "bg-slate-100 text-slate-800 rounded-tr-none text-right"
                            }`}>
                              <p>{msg.text}</p>
                              {msg.attachmentName && (
                                <span className={`text-[9px] font-mono mt-1 px-1.5 py-0.5 rounded inline-block ${self ? "bg-indigo-700 text-indigo-100" : "bg-slate-200 text-slate-600"}`}>
                                  📎 {msg.attachmentName}
                                </span>
                              )}
                            </div>
                            <span className="text-[8px] font-mono text-slate-400 mt-0.5">{new Date(msg.createdAt).toLocaleTimeString(isRTL ? "ar-EG" : "en-US", {hour: "numeric", minute: "2-digit"})}</span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="h-full flex flex-col justify-center items-center text-center text-slate-400">
                        <span className="text-2xl">🤝</span>
                        <p className="text-[11px] mt-2 leading-relaxed">{isRTL ? "اكتب أي تعليق أو استفسار أو اطلب تعديلاً من الشات المباشر" : "Initiate a chat loop with developers."}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Chat Inputs Footer form */}
                <form onSubmit={handleSendChatMessage} className="border-t border-slate-100 pt-3 relative flex gap-2">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder={isRTL ? "اكتب رسالة أو استشارة فنية..." : "Message support desk..."}
                    className="flex-1 text-[11px] font-semibold border border-slate-250/80 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-600 bg-slate-50 pr-7 pl-2"
                  />
                  <button 
                    type="button"
                    onClick={() => {
                      const attachment = prompt(isRTL ? "اسم الملف الملحق للشات:" : "Chat attachment emulated name:", "brand-brief.pdf");
                      if (attachment) {
                        setChatAttachment(attachment);
                        triggerAlert(isRTL ? `تم إلحاق ملف: ${attachment}` : `Attached: ${attachment}`);
                      }
                    }}
                    className="absolute right-2 top-6 text-slate-400 hover:text-indigo-600 cursor-pointer"
                    title="Attach file"
                  >
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <button 
                    type="submit"
                    className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow shadow-indigo-200 shrink-0 cursor-pointer flex items-center justify-center h-10 w-10"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>

              </div>

            </div>

          </div>
        )}

        {/* 5. SECTION: CREATE NEW ORDER FORM */}
        {activeTab === "new-order" && (
          <form onSubmit={handleClientSubmitOrder} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 animate-fadeIn text-xs text-slate-800">
            <h3 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-wider">{isRTL ? "بوابة صياغة متطلبات طلب جديد" : "Digital Service Wizard Options"}</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-700">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "اختر الخدمة التقنية *" : "Select Tech Service *"}</label>
                <select 
                  required
                  value={newOrderServiceId}
                  onChange={e => setNewOrderServiceId(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer"
                >
                  <option value="">{isRTL ? "--- انقر لتحديد الحزمة ---" : "--- Select core package ---"}</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{isRTL ? s.name : s.nameEn}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "اختر باقة الاسعار ومستويات SLA *" : "Operational Tier Package *"}</label>
                <select 
                  value={newOrderPkgId}
                  onChange={e => setNewOrderPkgId(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer"
                >
                  <option value="custom">{isRTL ? "الخطة التقنية المخصصة (طلب ميزانية)" : "Custom Plan (RFP)"}</option>
                  {packages.map(p => (
                    <option key={p.id} value={p.id}>{isRTL ? `${p.name} - (تبدأ من ${p.price.toLocaleString()} ر.س)` : p.nameEn}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">{isRTL ? "توصيف نطاق المشروع ومتطلبات علامتك التجارية *" : "Describe Project Requirements & Scopes *"}</label>
              <textarea
                required
                rows={4}
                value={newOrderDescr}
                onChange={e => setNewOrderDescr(e.target.value)}
                placeholder={isRTL ? "اكتب الخصائص، الوظائف، تفاصيل اللغات، وتفضيلات الهوية..." : "Detail specific features list or corporate notes..."}
                className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-700 border-t border-slate-50 pt-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "الميزانية المتوقعة للمشروع (ر.س)" : "Approximate budget target"}</label>
                <input 
                  type="text" 
                  placeholder={isRTL ? "مثال: 15,000 ر.س" : "E.g. 15,000 SAR"}
                  value={newOrderBudget}
                  onChange={e => setNewOrderBudget(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "مدة التنفيذ المطلوبة بالأيام" : "Required execution days SLA"}</label>
                <input 
                  type="text" 
                  placeholder={isRTL ? "مثال: 20 يوم عمل" : "E.g. 20 days"}
                  value={newOrderDuration}
                  onChange={e => setNewOrderDuration(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-700">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "كراسة الشروط أو ملف الهوية" : "RFPs or Design parameters"}</label>
                <input 
                  type="text"
                  placeholder={isRTL ? "اسم المستند المرفق (مثال: rfp_site.pdf)" : "E.g. spec_sheet.pdf"}
                  value={newOrderAttachmentName}
                  onChange={e => setNewOrderAttachmentName(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "قناة الدعم والمتابعة المفضلة" : "Preferred follow up loop channel"}</label>
                <select 
                  value={newOrderContact}
                  onChange={e => setNewOrderContact(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer"
                >
                  <option value="whatsapp">{isRTL ? "محادثات واتساب التلقائية" : "WhatsApp immediate notification"}</option>
                  <option value="portal">{isRTL ? "شات لوحة العميل فقط (سري وأمن)" : "Confidential Client Portal Chat"}</option>
                  <option value="phone">{isRTL ? "الاتصال الهاتفي المباشر" : "Direct telephone contact"}</option>
                </select>
              </div>
            </div>

            <button 
              type="submit"
              className="px-6 py-4 bg-gradient-to-r from-indigo-650 to-indigo-750 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-600/10 cursor-pointer"
            >
              {isRTL ? "إرسال وتوثيق الطلب الآن" : "Submit Scope and Generate Invoice"}
            </button>
          </form>
        )}

        {/* 6. SECTION: REQUEST CUSTOM QUOTATION */}
        {activeTab === "quotation-new" && (
          <form onSubmit={handleClientSubmitQuotation} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 animate-fadeIn text-xs text-slate-800">
            <h3 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-wider">{isRTL ? "نموذج مستقل لطلب تسعير تندر (RFP Quotation)" : "Enterprise Solicitation RFQ Form"}</h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">{isRTL ? "نوع الخدمة أو المنظومة الرقمية المطلوبة *" : "Target Digital Service Type *"}</label>
              <input 
                required
                type="text" 
                placeholder={isRTL ? "مثال: بوابة تكامل ZATCA وتوليد QR للفواتير" : "E.g. Gov ZATCA ERP Integration"}
                value={quoteServiceType}
                onChange={e => setQuoteServiceType(e.target.value)}
                className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">{isRTL ? "التفاصيل ونطاق المشروع المتوقع للمناقصة *" : "Specification of Scope & Intent *"}</label>
              <textarea
                required
                rows={4}
                value={quoteDescr}
                onChange={e => setQuoteDescr(e.target.value)}
                placeholder={isRTL ? "اكتب تفاصيل المعاملات، الحجم، تكرارية التشغيل، ولائحة الأمان..." : "Core requirements description..."}
                className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            <div className="flex items-center gap-3 py-1 select-none text-slate-600 font-semibold text-2xs">
              <input 
                type="checkbox" 
                id="quote_has_docs" 
                checked={quoteHasDocuments}
                onChange={e => setQuoteHasDocuments(e.target.checked)}
                className="cursor-pointer"
              />
              <label htmlFor="quote_has_docs" className="cursor-pointer">{isRTL ? "هل تتوفر كراسة مواصفات فنية أو تندر حكومي؟" : "Is there an official Government RFP/Tender Document?"}</label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-700 border-t border-slate-50 pt-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "تقدير المخصص المالي / الميزانية التقريبية (ر.س)" : "Allocated Capital / Approximate budget"}</label>
                <input 
                  type="text" 
                  placeholder="30,000 ر.س"
                  value={quoteBudget}
                  onChange={e => setQuoteBudget(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "تاريخ التسليم والاعتماد المطلوب" : "Absolute deadline date criteria"}</label>
                <input 
                  type="date" 
                  value={quoteDeadline}
                  onChange={e => setQuoteDeadline(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 font-mono text-center"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">{isRTL ? "اسم مستند المناقصة المرفق" : "RFP File Name Attachment"}</label>
              <input 
                type="text" 
                placeholder="tender_spec_zatca_v2.pdf"
                value={quoteAttachmentName}
                onChange={e => setQuoteAttachmentName(e.target.value)}
                className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            <button 
              type="submit"
              className="px-6 py-4 bg-gradient-to-r from-indigo-650 to-indigo-750 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-600/10 cursor-pointer"
            >
              {isRTL ? "إرسال طلب التسعيرة الآن" : "Submit Proposal request"}
            </button>
          </form>
        )}

        {/* 7. SECTION: INVOICES & PAYMENTS SIMULATOR */}
        {activeTab === "invoices" && (
          <div className="space-y-6 animate-fadeIn text-xs">
            
            {/* Financial summary card */}
            <div className="p-5 bg-white border border-slate-200 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4 text-slate-700">
              <div className="text-right">
                <h3 className="font-extrabold text-slate-900 text-sm">{isRTL ? "الحساب الضريبي الموحد للعميل" : "Client Unit Tax Profile"}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">{isRTL ? "يتم فرض ضريبة القيمة المضافة 15% على إيرادات الخدمات الرقمية وفق نظام الهيئة العامة للزكاة والضريبة والجمارك (ZATCA)." : "All financial values are calculated applying 15% VAT directives."}</p>
              </div>
              <div className="p-3.5 bg-indigo-50/40 border border-indigo-100 rounded-2xl text-center md:text-left min-w-44">
                <span className="text-[9px] text-slate-400 block uppercase font-bold">{isRTL ? "إجمالي المنفق المتراكم" : "Total spent"}</span>
                <strong className="text-lg font-mono text-indigo-700 font-black">
                  {clientInvoices.filter(inv => inv.status === "paid").reduce((sum, curr) => sum + curr.totalAmount, 0).toLocaleString()} ر.س
                </strong>
              </div>
            </div>

            {/* Invoices table ledger */}
            <div className="p-5 sm:p-6 bg-white border border-slate-200 rounded-3xl space-y-4">
              <h3 className="text-xs font-black text-slate-800 border-b border-slate-100 pb-2 uppercase tracking-wider">{isRTL ? "سجل كافة الفواتير المصدرة" : "Sales Invoice list"}</h3>

              {clientInvoices.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-bold">
                        <th className="pb-3 text-right">{isRTL ? "رقم الفاتورة" : "ID"}</th>
                        <th className="pb-3 text-right">{isRTL ? "تاريخ الإصدار" : "Date Issued"}</th>
                        <th className="pb-3 text-right">{isRTL ? "المبلغ قبل الضريبة" : "Net value"}</th>
                        <th className="pb-3 text-right">{isRTL ? "الـ VAT المقدرة 15%" : "VAT amount"}</th>
                        <th className="pb-3 text-right">{isRTL ? "الصافي الإجمالي للتحصيل" : "Gross Invoice Amount"}</th>
                        <th className="pb-3 text-center">{isRTL ? "الحالة المالية" : "Billing Status"}</th>
                        <th className="pb-3 text-center">{isRTL ? "الدفع والتحميل" : "Action"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                      {clientInvoices.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 font-mono font-bold text-slate-900">{item.invoiceNumber}</td>
                          <td className="py-4 text-slate-450 font-mono">{new Date(item.dateIssued).toLocaleDateString(isRTL ? "ar-EG" : "en-US")}</td>
                          <td className="py-4 font-mono text-slate-500">{item.subtotal.toLocaleString()} ر.س</td>
                          <td className="py-4 font-mono text-slate-400">{item.vatAmount.toLocaleString()} ر.س</td>
                          <td className="py-4 font-mono text-slate-900 font-black">{item.totalAmount.toLocaleString()} ر.س</td>
                          <td className="py-4 text-center">
                            <span className={`px-2.5 py-1 rounded text-[10px] font-black border ${
                              item.status === "paid" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                              item.status === "pending_verification" ? "bg-amber-50 text-amber-700 border-amber-100" :
                              "bg-indigo-50 text-indigo-700 border-indigo-150"
                            }`}>
                              {translateInvoiceStatus(item.status)}
                            </span>
                          </td>
                          <td className="py-4 text-center">
                            <div className="flex gap-1.5 justify-center">
                              {item.status === "unpaid" && (
                                <button 
                                  onClick={() => setPayInvoiceId(item.id)}
                                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-bold rounded cursor-pointer"
                                >
                                  {isRTL ? "إتمام السداد" : "Settle"}
                                </button>
                              )}
                              <button 
                                onClick={() => alert(isRTL ? `محاكاة تنزيل الفاتورة الضريبية الرسمية INV: ${item.invoiceNumber} بصيغة المقروء ومطابقة QR` : `Simulating PDF receipt download for invoice ${item.invoiceNumber}`)}
                                className="p-1 text-slate-550 hover:text-indigo-600 hover:bg-slate-100 rounded cursor-pointer"
                                title="Download invoice"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-slate-400 text-center py-8">{isRTL ? "لا توجد فواتير مالية مصدرة لحساب عميلك بعد." : "No issued invoices."}</p>
              )}
            </div>

            {/* Bank wire instructions & slip uploader simulation popup modal popup */}
            {payInvoiceId && (
              <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <form 
                  onSubmit={handleVerifyBankPayment}
                  className="bg-white border text-slate-800 border-slate-200 rounded-3xl w-full max-w-md p-6 sm:p-8 space-y-5 shadow-2xl relative text-right animate-scaleIn"
                >
                  <button 
                    type="button"
                    onClick={() => setPayInvoiceId(null)}
                    className="absolute top-4 left-4 p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>

                  <h3 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 block">🏦 {isRTL ? "محاكي تسوية الفاتورة والتحويل المصرفي" : "Bank Transfer Processor Form"}</h3>
                  
                  <div className="bg-slate-50 p-4 rounded-xl space-y-3 leading-relaxed border border-slate-150 text-2xs">
                    <p className="font-semibold text-slate-700">{isRTL ? "المعلومات المصرفية الرسمية لتسوية العقد:" : "BD Official Bank Wire coordinates:"}</p>
                    <div className="space-y-1 text-slate-600">
                      <p>• {isRTL ? "اسم البنك: مصرف الراجحي" : "Bank Nae: Al Rajhi Bank"}</p>
                      <p>• {isRTL ? "اسم الحساب: شركة مطورو الأعمال للحلول الاستشارية" : "Client Account: Business Developers Corp"}</p>
                      <p>• {isRTL ? "رقم الحساب: 328001009876543" : "Account: 328001009876543"}</p>
                      <p>• {isRTL ? "آيبان IBAN: SA808000000328001009876543" : "IBAN: SA808000000328001009876543"}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">{isRTL ? "الاسم المكتوب في الإيصال أو كود الحوالة *" : "Bank wire receipt coordinate detail *"}</label>
                    <input 
                      type="text" 
                      required
                      placeholder={isRTL ? "مثال: إيصال_تحويل_راجحي.pdf" : "receipt_rajhi_wire.pdf"}
                      value={payReceiptName}
                      onChange={e => setPayReceiptName(e.target.value)}
                      className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow shadow-indigo-200 cursor-pointer"
                  >
                    {isRTL ? "اعتماد ورفع ملف إيصال الدفع" : "Verify payment checkout upload"}
                  </button>
                </form>
              </div>
            )}

          </div>
        )}

        {/* 8. SECTION: SHARED FILES AND REPOS */}
        {activeTab === "files" && (
          <div className="p-5 sm:p-6 bg-white border border-slate-200 rounded-3xl space-y-4 animate-fadeIn text-xs">
            <h3 className="text-xs font-black text-slate-800 border-b border-slate-100 pb-2 uppercase tracking-wider">{isRTL ? "مستودع الأصول الرقمية والملفات الصادرة والواردة" : "Digital Asset File Library"}</h3>
            
            {portalFiles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {portalFiles.map((fileObj) => {
                  const targetOrd = orders.find(o => o.id === fileObj.orderId);
                  return (
                    <div key={fileObj.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between text-right space-y-3">
                      <div className="flex gap-2.5 items-start">
                        <div className="p-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl">
                          <FileIcon className="h-5 w-5" />
                        </div>
                        <div className="truncate flex-1">
                          <strong className="text-slate-800 font-extrabold text-xs block truncate" title={fileObj.name}>{fileObj.name}</strong>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{fileObj.size || "1.2 MB"} | {new Date(fileObj.createdAt).toLocaleDateString(isRTL ? "ar-EG" : "en-US")}</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center border-t border-slate-150 pt-3 text-2xs">
                        <span className="text-slate-450 tracking-tight font-semibold block uppercase">
                          {isRTL ? "مربوط بالطلب" : "Ref"}: <strong className="text-slate-800 shrink-0 font-mono text-[10px]">{targetOrd?.orderNumber || "BD-REF"}</strong>
                        </span>
                        
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase ${
                            fileObj.type === "deliverable" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-slate-100 text-slate-500 border border-slate-200"
                          }`}>
                            {fileObj.type === "deliverable" ? (isRTL ? "مخرجات" : "Deliverable") : (isRTL ? "مرفوع" : "Uploaded")}
                          </span>
                          <button 
                            onClick={() => alert(`Simulating file download: ${fileObj.name}`)}
                            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-indigo-650 transition-colors cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-400 text-center py-12">{isRTL ? "لا توجد مستندات مسجلة أو تسليم مخرجات شيفرات حالياً." : "No documents indexed."}</p>
            )}
          </div>
        )}

        {/* 9. SECTION: PORTAL SETTINGS */}
        {activeTab === "settings" && (
          <div className="space-y-6 animate-fadeIn text-slate-800 text-xs text-right">
            
            {/* Simulated 2FA setting */}
            <div className="p-6 bg-white border border-slate-200 rounded-3xl space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <ShieldAlert className="h-5 w-5 text-indigo-650" />
                <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">{isRTL ? "تفعيل نظام التحقق الثنائي للأمان OTP" : "Configure Multi-Factor Authentication"}</h3>
              </div>
              <p className="text-slate-500 text-2xs leading-relaxed">
                {isRTL 
                  ? "قم بترقية أمان أعمالك السحابية بتفعيل التحقق الإضافي. عند تفعيلها، سيقوم النظام بمطالبة رمز OTP مرسل لجوالك في كل عملية تسجيل دخول." 
                  : "MFA reinforces system security preventing credential misuse."
                }
              </p>
              
              <div className="flex items-center gap-4.5 pt-2">
                <button 
                  onClick={() => {
                    const toggleState = !profileForm.twoFactorEnabled;
                    setProfileForm({ ...profileForm, twoFactorEnabled: toggleState });
                    // Save
                    const users = getFromDB<PortalUser[]>("bd_users", []);
                    const updatedUsers = users.map(u => u.id === currentUser.id ? { ...u, twoFactorEnabled: toggleState } : u);
                    saveToDB("bd_users", updatedUsers);

                    triggerAlert(toggleState ? (isRTL ? "تم تفعيل التحقق الثنائي بنجاح!" : "MFA Activated") : (isRTL ? "تم إيقاف التحقق الثنائي." : "MFA Disabled"));
                  }}
                  className={`px-4 py-2.5 font-bold text-2xs rounded-xl cursor-pointer transition-all ${
                    profileForm.twoFactorEnabled 
                      ? "bg-rose-50 text-rose-700 border border-rose-200" 
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {profileForm.twoFactorEnabled ? (isRTL ? "إبطال الأمان الإضافي" : "Deactivate OTP MFA") : (isRTL ? "تفعيل التحقق الثنائي الآمن" : "Enable OTP MFA")}
                </button>
                {profileForm.twoFactorEnabled && (
                  <span className="text-emerald-700 font-bold text-2xs flex items-center gap-1">
                    ✔️ {isRTL ? "نظام الـ OTP نشط ويحمي حسابك." : "OTP active."}
                  </span>
                )}
              </div>
            </div>

            {/* Simulated password resetting credentials */}
            <form 
              onSubmit={e => {
                e.preventDefault();
                triggerAlert(isRTL ? "تم تعديل وحفظ رمز كلمة المرور الجديد." : "Passcode updated.");
              }} 
              className="p-6 bg-white border border-slate-200 rounded-3xl space-y-4 text-slate-700"
            >
              <h3 className="font-extrabold text-slate-900 text-xs border-b border-slate-150 pb-2 uppercase tracking-wider">{isRTL ? "تحديث رمز المرور السري" : "Update account password"}</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-2xs font-bold text-slate-600 block">{isRTL ? "كلمة المرور الجديدة *" : "New password *"}</span>
                  <input required type="password" placeholder="••••••••" className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <span className="text-2xs font-bold text-slate-600 block">{isRTL ? "تأكيد كلمة المرور الجديدة *" : "Confirm new password *"}</span>
                  <input required type="password" placeholder="••••••••" className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 focus:outline-none" />
                </div>
              </div>

              <button type="submit" className="px-5 py-2.5 bg-slate-800 hover:bg-slate-905 text-white rounded-xl text-xs font-bold transition-all cursor-pointer">
                {isRTL ? "تحديث وتأكيد الرمز" : "Confirm passcode reset"}
              </button>
            </form>

          </div>
        )}

      </main>

    </div>
  );
}
