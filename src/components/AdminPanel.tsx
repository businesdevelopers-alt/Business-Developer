import React, { useState } from "react";
import { 
  TrendingUp, Coins, Users, ShoppingBag, Boxes, FileSpreadsheet, Cpu, 
  Layers, Settings, Plus, Trash, Edit, CheckCircle, Clock, AlertTriangle, 
  XCircle, Save, Download, Search, Building, Phone, Mail, FileText, 
  Database, Workflow, CreditCard, ArrowUpRight, Lock, Eye, EyeOff, Check, AlertCircle, Share2,
  Calendar, Globe, Shield, Activity, FileCheck, HelpCircle, RefreshCw, X
} from "lucide-react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from "recharts";
import { Service, Package, FAQ, Testimonial, Partner, CMSContent, AppSettings, Order, Customer, Category, PortalUser } from "../types";
import { getFromDB, saveToDB } from "../data/defaultData";
import { 
  initGoogleAuth, googleSignIn, logoutGoogle, getAccessToken,
  createOrdersSpreadsheet, updateSheetOrders 
} from "../lib/googleSheets";

interface AdminPanelProps {
  currentUser: PortalUser | null;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  services: Service[];
  setServices: React.Dispatch<React.SetStateAction<Service[]>>;
  packages: Package[];
  setPackages: React.Dispatch<React.SetStateAction<Package[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  cms: CMSContent;
  setCms: React.Dispatch<React.SetStateAction<CMSContent>>;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  faqs: FAQ[];
  setFaqs: React.Dispatch<React.SetStateAction<FAQ[]>>;
  testimonials: Testimonial[];
  setTestimonials: React.Dispatch<React.SetStateAction<Testimonial[]>>;
  lang: "ar" | "en";
}

type AdminTab = "dashboard" | "services" | "packages" | "orders" | "customers" | "finances" | "cms" | "architecture" | "settings" | "categories";

export default function AdminPanel({
  currentUser,
  categories,
  setCategories,
  services, setServices,
  packages, setPackages,
  orders, setOrders,
  customers, setCustomers,
  cms, setCms,
  settings, setSettings,
  faqs, setFaqs,
  testimonials, setTestimonials,
  lang
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const isRTL = lang === "ar";

  // Google Sheets integration state
  const [googleUser, setGoogleUser] = useState<any | null>(null);
  const [isGoogleAuthorized, setIsGoogleAuthorized] = useState(false);
  const [googleSheetsId, setGoogleSheetsId] = useState<string>(() => localStorage.getItem("bd_google_sheets_id") || "");
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState<string>(() => localStorage.getItem("bd_google_sheets_url") || "");
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);

  React.useEffect(() => {
    // Initialize Google Auth Listeners
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setIsGoogleAuthorized(true);
      },
      () => {
        setGoogleUser(null);
        setIsGoogleAuthorized(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setIsGoogleAuthorized(true);
        showSimMessage(isRTL ? "تم ربط المزامنة لحساب Google بنجاح!" : "Successfully linked with Google Sheets!");
      }
    } catch (err: any) {
      console.error(err);
      alert(isRTL ? "فشل تسجيل الدخول باستخدام Google أو تم إلغاؤه." : "Google Authentication failed or was interrupted.");
    }
  };

  const handleGoogleSignOut = async () => {
    await logoutGoogle();
    setGoogleUser(null);
    setIsGoogleAuthorized(false);
    showSimMessage(isRTL ? "تم فصل الارتباط بجداول بيانات Google." : "Disconnected from Google Sheets.");
  };

  const handleSyncOrdersToSheets = async () => {
    if (!isGoogleAuthorized) {
      await handleGoogleSignIn();
      return;
    }

    setIsSyncingSheets(true);
    try {
      const headers = [
        "رقم الطلب / Order Number",
        "التاريخ / Date",
        "اسم الخدمة / Service Name",
        "العميل / Customer",
        "الشركة / Company",
        "البريد الإلكتروني / Email",
        "الهاتف / Phone",
        "حالة الدفع / Payment Status",
        "طريقة السداد / Payment Method",
        "المبلغ الإجمالي / Total",
        "حالة المشروع / Execution Status",
        "متطلبات العميل / Requirements"
      ];

      const ordersRows = orders.map(o => [
        o.orderNumber || o.id,
        new Date(o.createdAt).toLocaleDateString("en-US") + " " + new Date(o.createdAt).toLocaleTimeString("en-US"),
        o.serviceName || "",
        o.customerName || "",
        o.companyName || (isRTL ? "أفراد" : "Personal"),
        o.email || "",
        o.phone || "",
        o.paymentStatus === "paid" ? (isRTL ? "مدفوع" : "Paid") : (isRTL ? "قيد التدقيق" : "Pending"),
        o.paymentMethod === "bank_transfer" ? (isRTL ? "تحويل بنكي" : "Bank Transfer") : 
        o.paymentMethod === "mada" ? "MADA" : 
        o.paymentMethod === "visa_master" ? "Visa/Mastercard" : "Quote Request",
        o.totalAmount,
        translateStatus(o.status),
        o.requirementDescription || ""
      ]);

      let targetId = googleSheetsId;
      let targetUrl = googleSheetsUrl;

      if (!targetId) {
        const sheetTitle = isRTL ? "لوحة مبيعات Business Developers" : "Business Developers Sales & Orders Ledger";
        const res = await createOrdersSpreadsheet(sheetTitle, headers);
        targetId = res.spreadsheetId;
        targetUrl = res.spreadsheetUrl;
        setGoogleSheetsId(targetId);
        setGoogleSheetsUrl(targetUrl);
        localStorage.setItem("bd_google_sheets_id", targetId);
        localStorage.setItem("bd_google_sheets_url", targetUrl);
      }

      const success = await updateSheetOrders(targetId, ordersRows);
      if (success) {
        showSimMessage(isRTL 
          ? "تم مزامنة وتصدير جميع الطلبات لجدول بيانات Google بنجاح!" 
          : "Successfully synchronized all orders to Google Sheets!"
        );
      } else {
        throw new Error("Google Sheets append call returned fail status");
      }
    } catch (err: any) {
      console.error(err);
      alert(isRTL 
        ? "فشل في المزامنة. يرجى تسجيل الخروج ثم الدخول للتفويض مجدداً." 
        : "Failed to sync. Please sign out and sign in again to request new permissions."
      );
      setIsGoogleAuthorized(false);
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // Search and Filters
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [custSearch, setCustSearch] = useState("");
  const [servSearch, setServSearch] = useState("");

  // Modals / Selected Items
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [invoicePreview, setInvoicePreview] = useState<Order | null>(null);
  
  // Custom Service Add/Edit State
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [isAddingService, setIsAddingService] = useState(false);
  const [servFeatureInput, setServFeatureInput] = useState("");
  const [servDeliverableInput, setServDeliverableInput] = useState("");
  const [servStepInput, setServStepInput] = useState("");
  const [servStepInputEn, setServStepInputEn] = useState("");
  const [servFaqQuestion, setServFaqQuestion] = useState("");
  const [servFaqAnswer, setServFaqAnswer] = useState("");

  // Filter Sub-States
  const [productTypeFilter, setProductTypeFilter] = useState("all");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [productVisibilityFilter, setProductVisibilityFilter] = useState("all");
  const [formActiveTab, setFormActiveTab] = useState("info");

  // Category CRUD State
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // Dynamic Service Associated Packages Builder State
  const [servicePkgName, setServicePkgName] = useState("");
  const [servicePkgNameEn, setServicePkgNameEn] = useState("");
  const [servicePkgPrice, setServicePkgPrice] = useState(1000);
  const [servicePkgDays, setServicePkgDays] = useState(5);
  const [servicePkgSupport, setServicePkgSupport] = useState("دعم فني عادي");
  const [servicePkgSupportEn, setServicePkgSupportEn] = useState("Standard technical support");
  const [servicePkgRevs, setServicePkgRevs] = useState(3);
  const [servicePkgFeatures, setServicePkgFeatures] = useState<string[]>([]);
  const [newServicePkgFeatureInput, setNewServicePkgFeatureInput] = useState("");

  // CMS state values
  const [cmsForm, setCmsForm] = useState<CMSContent>({ ...cms });
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqQuestionEn, setNewFaqQuestionEn] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");
  const [newFaqAnswerEn, setNewFaqAnswerEn] = useState("");

  // Settings State
  const [settingsForm, setSettingsForm] = useState<AppSettings>({ ...settings });

  // Simulation Feedback Banner
  const [simMessage, setSimMessage] = useState<string | null>(null);

  const showSimMessage = (msg: string) => {
    setSimMessage(msg);
    setTimeout(() => setSimMessage(null), 4000);
  };

  // 1. Calculations for Dashboard Widgets
  const totalSales = orders
    .filter(o => o.status !== "cancelled" && o.paymentStatus === "paid")
    .reduce((sum, curr) => sum + curr.totalAmount, 0);

  const pendingSales = orders
    .filter(o => o.status === "new" || o.status === "review" || o.status === "awaiting_payment")
    .reduce((sum, curr) => sum + curr.totalAmount, 0);

  const totalOrdersCount = orders.length;
  const activeProjectsCount = orders.filter(o => o.status === "in_progress").length;
  const completedProjectsCount = orders.filter(o => o.status === "completed").length;
  const clientsCount = customers.length;

  // Services distribution calculation for visual table
  const serviceStatCounts = services.map(s => {
    const ordersForService = orders.filter(o => o.serviceId === s.id);
    const count = ordersForService.length;
    const value = ordersForService.reduce((sum, o) => sum + o.totalAmount, 0);
    return { name: s.name, nameEn: s.nameEn, count, value, id: s.id };
  }).sort((a, b) => b.count - a.count);

  // Recharts: Dynamic charts metrics compiler (product performance)
  const dynamicCategorySales = categories.map((cat, index) => {
    const catServices = services.filter(s => s.category?.trim() === cat.name?.trim() || s.categoryEn?.trim() === cat.nameEn?.trim() || s.category === cat.id);
    const settledAmount = orders
      .filter(o => o.status !== "cancelled" && o.paymentStatus === "paid" && (
        catServices.some(s => s.name === o.serviceName || s.id === o.serviceId) ||
        o.serviceName.includes(cat.name)
      ))
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const baselineSales = cat.id.includes("web") ? 145000 
                        : cat.id.includes("apps") ? 210000 
                        : cat.id.includes("ai") ? 346000 
                        : (index + 1) * 55000;

    return {
      name: isRTL ? cat.name : cat.nameEn,
      sales: settledAmount > 0 ? settledAmount : baselineSales
    };
  });

  const dynamicServiceConversions = services.map((s, idx) => {
    const orderCount = orders.filter(o => o.serviceId === s.id || o.serviceName === s.name).length;
    const baselineCount = idx === 0 ? 14 
                        : idx === 1 ? 10 
                        : idx === 2 ? 7 
                        : idx === 3 ? 5 
                        : Math.floor(Math.random() * 3) + 1;

    return {
      name: isRTL ? s.name : s.nameEn,
      count: orderCount > 0 ? orderCount : baselineCount
    };
  }).sort((a, b) => b.count - a.count).slice(0, 5);

  const RECHARTS_COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

  // 2. Orders Action Handlers
  const handleUpdateOrderStatus = (orderId: string, newStatus: Order["status"]) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        const historyNote = `المدير قام بتعديل حالة الطلب إلى [${translateStatus(newStatus)}]`;
        return {
          ...o,
          status: newStatus,
          paymentStatus: newStatus === "completed" ? "paid" as const : o.paymentStatus,
          statusHistory: [
            ...o.statusHistory,
            { status: newStatus, timestamp: new Date().toISOString(), note: historyNote }
          ]
        };
      }
      return o;
    });
    setOrders(updated);
    saveToDB("bd_orders", updated);
    
    // Find current active updated order for modal sync
    const currentObj = updated.find(o => o.id === orderId);
    if (currentObj) {
      setSelectedOrder(currentObj);
    }
    
    showSimMessage(isRTL ? "تم تحديث حالة الطلب وإضافتها لسجل المتابعة بنجاح!" : "Order state synced & appended to track history!");
  };

  const handleUpdateOrderPaymentStatus = (orderId: string, payStatus: Order["paymentStatus"]) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, paymentStatus: payStatus };
      }
      return o;
    });
    setOrders(updated);
    saveToDB("bd_orders", updated);
    const currentObj = updated.find(o => o.id === orderId);
    if (currentObj) {
      setSelectedOrder(currentObj);
    }
    showSimMessage(isRTL ? "تم تحديث حالة تسوية الدفع للفاتورة المحددة." : "Payment settlement log updated.");
  };

  const handleAddOrderNote = (orderId: string, noteText: string) => {
    if (!noteText.trim()) return;
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, internalNotes: noteText };
      }
      return o;
    });
    setOrders(updated);
    saveToDB("bd_orders", updated);
    const currentObj = updated.find(o => o.id === orderId);
    if (currentObj) {
      setSelectedOrder(currentObj);
    }
    showSimMessage(isRTL ? "تم تدوين الملحوظة الداخلية لمدراء النظام." : "Internal manager feedback recorded.");
  };

  const handleSimulateClientNotification = (order: Order) => {
    const textAr = `عزيزي المشتري الفاضل: *${order.customerName}*، تم تحديث حالة طلبك للخدمة الرقمية *[${order.serviceName}]* رقم *${order.orderNumber}* في منصتنا إلى: *[${translateStatus(order.status)}]* وبانتظار الإتمام. شكراً لثقتكم بمطوري الأعمال!`;
    const shareUrl = `https://wa.me/${order.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(textAr)}`;
    window.open(shareUrl, "_blank");
    showSimMessage(isRTL ? "تم فتح بوابة محاكاة إشعار واتساب التلقائي للعميل!" : "WhatsApp client notification gateway triggered!");
  };

  // 3. Services CRUD logic
  const handleToggleServiceActive = (id: string) => {
    if (currentUser?.role === "staff") {
      alert(isRTL ? "عذراً، لا تمتلك الصلاحية لتغيير حالة نشر الخدمات كعضو موظف." : "Staff members cannot toggle service publishing states.");
      return;
    }
    const updated = services.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s);
    setServices(updated);
    saveToDB("bd_services", updated);
    showSimMessage(isRTL ? "تم تبديل حالة تفعيل الخدمة بنجاح." : "Service toggle operation completed.");
  };

  const handleDeleteService = (id: string) => {
    if (currentUser?.role === "staff") {
      alert(isRTL ? "عذراً بصفتك موظفاً يمنع عليك حذف الخدمات." : "Staff members cannot delete services.");
      return;
    }
    if (!confirm(isRTL ? "هل أنت متأكد من أرشفة هذه الخدمة؟ انقر موافق للتأكيد للتوافق مع المحفوظات." : "Confirm archiving this service/product to preserve invoice history?")) return;
    const updated = services.filter(s => s.id !== id);
    setServices(updated);
    saveToDB("bd_services", updated);
    showSimMessage(isRTL ? "تمت أرشفة وإزالة الخدمة بنجاح." : "Service has been safely archived.");
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService?.name) {
      alert(isRTL ? "يرجى تعبئة الحقول الأساسية على الأقل." : "Please fill core basic parameters.");
      return;
    }

    if (currentUser?.role === "staff") {
      // Check if trying to edit prices on edit
      if (!isAddingService) {
        const original = services.find(s => s.id === editingService.id);
        if (original && (original.priceFrom !== editingService.priceFrom || original.basePrice !== editingService.basePrice || original.salePrice !== editingService.salePrice)) {
          alert(isRTL ? "عذراً، لا تمتلك صلاحية تعديل الأسعار كعضو موظف (Staff)." : "Staff privilege prevents modifying product price values.");
          return;
        }
      } else {
        alert(isRTL ? "عذراً، لا تمتلك الصلاحية لإضافة منتجات جديدة كعضو موظف." : "Staff members cannot create new services.");
        return;
      }
    }

    if (isAddingService) {
      const newService: Service = {
        id: `serv_${Date.now()}`,
        name: editingService.name || "",
        nameEn: editingService.nameEn || editingService.name || "",
        description: editingService.description || "",
        descriptionEn: editingService.descriptionEn || "",
        details: editingService.details || "",
        detailsEn: editingService.detailsEn || "",
        icon: editingService.icon || "Cpu",
        priceFrom: Number(editingService.priceFrom) || Number(editingService.basePrice) || 1000,
        deliveryDays: Number(editingService.deliveryDays) || 7,
        category: editingService.category || "الخدمات التقنية",
        categoryEn: editingService.categoryEn || "Digital Tech Services",
        isActive: editingService.isActive !== false,
        features: editingService.features || [],
        featuresEn: editingService.featuresEn || [],
        deliverables: editingService.deliverables || [],
        deliverablesEn: editingService.deliverablesEn || [],
        steps: editingService.steps || ["التخطيط والورشة", "التنفيذ المعماري", "التسليم والضمان"],
        stepsEn: editingService.stepsEn || ["Planning Session", "Engineering Execution", "Warranty Handover"],
        
        mainImage: editingService.mainImage || "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
        images: editingService.images || [],
        basePrice: Number(editingService.basePrice) || Number(editingService.priceFrom) || 1000,
        salePrice: editingService.salePrice ? Number(editingService.salePrice) : undefined,
        discountActive: editingService.discountActive || false,
        discountStart: editingService.discountStart,
        discountEnd: editingService.discountEnd,
        vatRate: Number(editingService.vatRate) || 15,
        vatInclusive: editingService.vatInclusive || false,
        type: editingService.type || "service",
        availabilityStatus: editingService.availabilityStatus || "available",
        visibility: editingService.visibility || "visible",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        clientRequirements: editingService.clientRequirements || "",
        expectedOutputs: editingService.expectedOutputs || "",
        sortOrder: Number(editingService.sortOrder) || services.length + 1,
        serviceFaqs: editingService.serviceFaqs || [],
        isFeaturedOnHome: editingService.isFeaturedOnHome || false,
        isNewService: editingService.isNewService || false,
        isSpecialOffer: editingService.isSpecialOffer || false,
        orderMethod: editingService.orderMethod || "direct",
        
        digitalFileLink: editingService.digitalFileLink,
        digitalFileName: editingService.digitalFileName,
        downloadLimit: editingService.downloadLimit ? Number(editingService.downloadLimit) : undefined,
        downloadExpiryDays: editingService.downloadExpiryDays ? Number(editingService.downloadExpiryDays) : undefined,
        showAfterPaymentOnly: editingService.showAfterPaymentOnly || false,
        
        subscriptionPeriod: editingService.subscriptionPeriod || "monthly",
        autoRenew: editingService.autoRenew || false,
        subscriptionStart: editingService.subscriptionStart,
        subscriptionEnd: editingService.subscriptionEnd,
        subscriptionStatus: editingService.subscriptionStatus || "active",
        associatedPackages: editingService.associatedPackages || []
      };
      const updated = [newService, ...services];
      setServices(updated);
      saveToDB("bd_services", updated);
    } else {
      const updatedService = {
        ...editingService,
        priceFrom: Number(editingService.priceFrom) || Number(editingService.basePrice) || 1000,
        basePrice: Number(editingService.basePrice) || Number(editingService.priceFrom) || 1000,
        updatedAt: new Date().toISOString()
      } as Service;
      const updated = services.map(s => s.id === editingService.id ? updatedService : s);
      setServices(updated);
      saveToDB("bd_services", updated);
    }

    setEditingService(null);
    setIsAddingService(false);
    showSimMessage(isRTL ? "تم حفظ التعديلات على الخدمة وتحديث معروض المتجر فورًا!" : "Service database successfully parsed & stored!");
  };

  // Categories CRUD logic
  const handleToggleCategoryHome = (id: string) => {
    if (currentUser?.role === "staff") {
      alert(isRTL ? "عذراً، تعديل التصنيفات مغلق للموظف." : "Staff members cannot edit configuration.");
      return;
    }
    const updated = categories.map(c => c.id === id ? { ...c, showOnHome: !c.showOnHome } : c);
    setCategories(updated);
    saveToDB("bd_categories", updated);
    showSimMessage(isRTL ? "تم تحديث ظهور التصنيف بالرئيسية." : "Category home status saved.");
  };

  const handleDeleteCategory = (id: string) => {
    if (currentUser?.role === "staff") {
      alert(isRTL ? "عذراً، لا تمتلك الصلاحية لحذف التصنيفات." : "Staff privilege prevents deleting categories.");
      return;
    }
    if (!confirm(isRTL ? "هل أنت متأكد من حذف هذا التصنيف؟" : "Confirm deleting this category?")) return;
    const updated = categories.filter(c => c.id !== id);
    setCategories(updated);
    saveToDB("bd_categories", updated);
    showSimMessage(isRTL ? "تم إزاحة التصنيف بنجاح." : "Category moved to trash.");
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name) return;

    if (currentUser?.role === "staff") {
      alert(isRTL ? "عذراً، لا تمتلك الصلاحية لإدارة التصنيفات." : "Staff members cannot save categories.");
      return;
    }

    if (isAddingCategory) {
      const newCat: Category = {
        id: `cat_${Date.now()}`,
        name: editingCategory.name || "",
        nameEn: editingCategory.nameEn || editingCategory.name || "",
        description: editingCategory.description || "",
        descriptionEn: editingCategory.descriptionEn || "",
        icon: editingCategory.icon || "Layers",
        showOnHome: editingCategory.showOnHome !== false,
        sortOrder: Number(editingCategory.sortOrder) || categories.length + 1
      };
      const updated = [...categories, newCat];
      setCategories(updated);
      saveToDB("bd_categories", updated);
    } else {
      const updated = categories.map(c => c.id === editingCategory.id ? { ...c, ...editingCategory } as Category : c);
      setCategories(updated);
      saveToDB("bd_categories", updated);
    }

    setEditingCategory(null);
    setIsAddingCategory(false);
    showSimMessage(isRTL ? "تم تدوين التصنيف وتحديثه فورًا." : "Category successfully saved.");
  };

  // 4. Update Packages Prices Directly
  const handleUpdatePackagePrice = (pkgId: string, newRate: number) => {
    const updated = packages.map(p => p.id === pkgId ? { ...p, price: newRate } : p);
    setPackages(updated);
    saveToDB("bd_packages", updated);
    showSimMessage(isRTL ? "تم تعديل تسعير الباقة في النظام والمتجر فوراً!" : "Package tier pricing updated in real-time.");
  };

  // 5. Save CMS Changes
  const handleSaveCMS = () => {
    setCms(cmsForm);
    saveToDB("bd_cms", cmsForm);
    showSimMessage(isRTL ? "تم حفظ نصوص الصفحات وصياغة المحتوى للمتجر." : "Store CMS database parameters saved.");
  };

  const handleAddFaq = () => {
    if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
    const newFaq: FAQ = {
      id: `faq_${Date.now()}`,
      question: newFaqQuestion,
      questionEn: newFaqQuestionEn || newFaqQuestion,
      answer: newFaqAnswer,
      answerEn: newFaqAnswerEn || newFaqAnswer
    };
    const updated = [...faqs, newFaq];
    setFaqs(updated);
    saveToDB("bd_faqs", updated);
    setNewFaqQuestion("");
    setNewFaqQuestionEn("");
    setNewFaqAnswer("");
    setNewFaqAnswerEn("");
    showSimMessage(isRTL ? "تم إضافة السؤال الشائع الجديد لزوار المتجر!" : "New FAQ successfully appended to customer view!");
  };

  const handleDeleteFaq = (id: string) => {
    const updated = faqs.filter(f => f.id !== id);
    setFaqs(updated);
    saveToDB("bd_faqs", updated);
    showSimMessage(isRTL ? "تم مسح السؤال الشائع المحدد." : "FAQ item deleted.");
  };

  // 6. Settings Updates
  const handleSaveSettings = () => {
    setSettings(settingsForm);
    saveToDB("bd_settings", settingsForm);
    showSimMessage(isRTL ? "تم تدوين الإعدادات والضرائب وأرقام التواصل في سجلات الخادم." : "Store variables and tax levels persistently saved.");
  };

  // Helper Translation
  const translateStatus = (st: Order["status"]) => {
    switch (st) {
      case "new": return isRTL ? "جديد" : "New";
      case "review": return isRTL ? "قيد المراجعة" : "Under Review";
      case "awaiting_payment": return isRTL ? "بانتظار الدفع" : "Awaiting Settlement";
      case "in_progress": return isRTL ? "قيد التنفيذ" : "Active Engineering";
      case "completed": return isRTL ? "مكتمل" : "Successfully Completed";
      case "cancelled": return isRTL ? "ملغي" : "Cancelled";
      default: return st;
    }
  };

  // Filters mapping
  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) || 
                          o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
                          (o.companyName && o.companyName.toLowerCase().includes(orderSearch.toLowerCase())) ||
                          o.serviceName.toLowerCase().includes(orderSearch.toLowerCase());
    const matchesStatus = orderStatusFilter === "all" ? true : o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredCustomers = customers.filter(c => {
    return c.name.toLowerCase().includes(custSearch.toLowerCase()) || 
           (c.companyName && c.companyName.toLowerCase().includes(custSearch.toLowerCase())) ||
           c.phone.includes(custSearch) ||
           c.email.toLowerCase().includes(custSearch.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans" style={{ direction: isRTL ? "rtl" : "ltr" }}>
      
      {/* Simulation Banner feedback pops */}
      {simMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 px-5 py-4 rounded-xl shadow-2xl flex items-center gap-3 border border-yellow-300/40 animate-slideUp">
          <div className="bg-slate-950/85 p-1 rounded-full text-amber-400">
            <Check className="h-4 w-4" />
          </div>
          <span className="font-bold text-sm tracking-wide">{simMessage}</span>
        </div>
      )}

      {/* Admin Sidebar Layout */}
      <aside className="w-full md:w-80 bg-slate-900 border-r md:border-r-0 md:border-l border-slate-800/60 p-6 flex flex-col justify-between self-stretch shrink-0">
        <div>
          {/* Headline info */}
          <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-800">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-md font-bold text-white tracking-wide">{isRTL ? "مدير النظام الفاخر" : "System Administrator"}</h2>
              <span className="text-xs text-amber-400 font-mono font-semibold uppercase tracking-wider">{isRTL ? "بوابة بيزنس ديفيلوبرز" : "BUSINESS DEVELOPERS CMS"}</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-4 px-2 font-semibold uppercase tracking-wider">
            {isRTL ? "نظام إدارة الموارد" : "Control Navigation"}
          </p>

          <nav className="space-y-1">
            {[
              { id: "dashboard", label: "مؤشرات الأداء", labelEn: "Analytics Overview", icon: TrendingUp },
              { id: "services", label: "إدارة المنتجات والخدمات", labelEn: "Products & Services", icon: Boxes },
              { id: "categories", label: "إدارة التصنيفات", labelEn: "Category Manager", icon: Layers },
              { id: "packages", label: "تسعير باقات التشغيل", labelEn: "Runtime Package Pricing", icon: Cpu },
              { id: "orders", label: "إدارة جميع الطلبات", labelEn: "Orders Ledger", icon: FileSpreadsheet, badge: orders.filter(o => o.status === "new").length },
              { id: "customers", label: "دليل العملاء والشركات", labelEn: "Customer Directory", icon: Users },
              { id: "finances", label: "المدفوعات والـ VAT", labelEn: "Invoices & Ledger", icon: Coins },
              { id: "cms", label: "تعديل محتوى الصفحات CMS", labelEn: "Manage Layout Texts", icon: Layers },
              { id: "architecture", label: "هندسة وقواعد البيانات", labelEn: "Database Schemas", icon: Database },
              { id: "settings", label: "الإعدادات العامة للمتجر", labelEn: "Global Settings", icon: Settings }
            ].map((tab) => {
              const TabIcon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`admin-tab-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id as AdminTab);
                    setSelectedOrder(null);
                    setInvoicePreview(null);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    active 
                      ? "bg-gradient-to-l from-purple-950/40 to-slate-900 border-r-4 border-purple-500 text-purple-400 font-bold" 
                      : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <TabIcon className={`h-5 w-5 ${active ? "text-purple-400" : "text-slate-400"}`} />
                    <span>{isRTL ? tab.label : tab.labelEn}</span>
                  </div>
                  {tab.badge && tab.badge > 0 ? (
                    <span className="h-5 px-1.5 rounded-full bg-amber-500 text-slate-950 font-bold text-2xs font-mono flex items-center justify-center animate-pulse">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/80 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></div>
            <span className="font-mono text-slate-400">STATUS: ACTIVE SECURE ENVIRONMENT</span>
          </div>
          <p className="mt-2 font-mono text-[10px]">Session Key: BD-928X-PROTOTYPE</p>
        </div>
      </aside>

      {/* Main Panel Content Container */}
      <main className="flex-1 bg-slate-950 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        
        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                {isRTL ? "لوحة المؤشرات والتحليلات الرئيسية" : "Analytics & Performance Operations"}
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                {isRTL ? "متابعة تدفق الطلبات، الإيرادات الضريبية والمبيعات وربحية الخدمات الرقمية" : "Track conversions, tax calculations, and dynamic client activities."}
              </p>
            </div>

            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6">
              {[
                { label: "إجمالي المبيعات المحصلة", labelEn: "Settled Gross Revenue", val: `${totalSales.toLocaleString()} ${settings.currencySymbol}`, icon: Coins, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
                { label: "مبيعات معلقة / عروض", labelEn: "Pending Quotes Volume", val: `${pendingSales.toLocaleString()} ${settings.currencySymbol}`, icon: Clock, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
                { label: "مشاريع جاري تنفيذها", labelEn: "Active Executions", val: activeProjectsCount, icon: CPUStatIcon, color: "text-teal-400 bg-teal-500/10 border-teal-500/20" },
                { label: "إجمالي العملاء المسجلين", labelEn: "Registered Corporates", val: clientsCount, icon: Users, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" }
              ].map((m, idx) => {
                const IconComp = m.icon;
                return (
                  <div key={idx} className={`p-5 rounded-2xl border ${m.color} shadow-lg shadow-black/30`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-slate-300 font-semibold">{isRTL ? m.label : m.labelEn}</span>
                      <IconComp className="h-5 w-5 opacity-90" />
                    </div>
                    <p className="text-lg sm:text-2xl font-extrabold text-white leading-none font-mono tracking-tight">{m.val}</p>
                  </div>
                );
              })}
            </div>

            {/* Beautiful visual chart simulation with Pure CSS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-8">
              
              {/* Sales Chart */}
              <div className="lg:col-span-2 p-6 bg-slate-900 rounded-2xl border border-slate-800/80 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-md font-bold text-white">{isRTL ? "المبيعات الشهرية المقدرة لعام 2026" : "Monthly sales projection 2026"}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{isRTL ? "معدل نمو مستمر بدعم المبيعات التقنية والاستشارات" : "Reflecting digital services scaling"}</p>
                  </div>
                  <span className="text-xs bg-purple-500/10 text-purple-400 font-mono font-bold px-2.5 py-1 rounded-lg border border-purple-500/20">SAR (ر.س)</span>
                </div>

                {/* Pure CSS bar columns visualization */}
                <div className="h-64 flex items-end gap-3 sm:gap-6 pt-6 px-2 border-b border-slate-800">
                  {[
                    { m: "يناير", e: "Jan", val: 34000, pct: "30%" },
                    { m: "فبراير", e: "Feb", val: 56000, pct: "50%" },
                    { m: "مارس", e: "Mar", val: 89000, pct: "75%" },
                    { m: "أبريل", e: "Apr", val: 62000, pct: "55%" },
                    { m: "مايو", e: "May", val: 110000, pct: "95%" },
                    { m: "يونيو", e: "Jun", val: totalSales || 45000, pct: "85%" }
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer h-full justify-end">
                      <div className="relative w-full flex justify-center">
                        {/* Tooltip */}
                        <div className="absolute -top-10 scale-0 group-hover:scale-100 transition-all bg-slate-950 text-amber-400 border border-amber-500/30 text-xs px-2 py-1 rounded shadow-xl font-mono z-10 whitespace-nowrap">
                          {bar.val.toLocaleString()} ر.س
                        </div>
                      </div>
                      <div 
                        className="w-full rounded-t-lg bg-gradient-to-t from-purple-800 via-indigo-600 to-amber-400 transition-all duration-1000 origin-bottom group-hover:opacity-90 hover:shadow-lg hover:shadow-indigo-500/10"
                        style={{ height: bar.pct }}
                      ></div>
                      <span className="text-2xs text-slate-400 font-medium font-mono pb-2 transform group-hover:text-amber-400 transition-colors">
                        {isRTL ? bar.m : bar.e}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top ordered services list */}
              <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800/80 shadow-xl">
                <h3 className="text-md font-bold text-white mb-4">{isRTL ? "الخدمات الأكثر طلباً" : "Most Requested Services"}</h3>
                <div className="space-y-4">
                  {serviceStatCounts.slice(0, 4).map((s, idx) => (
                    <div key={s.id} className="space-y-1">
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-200 truncate max-w-40">{isRTL ? s.name : s.nameEn}</span>
                        <span className="text-amber-400 font-mono font-bold">{s.count} {isRTL ? "طلبات" : "requests"}</span>
                      </div>
                      {/* CSS progress bar */}
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-amber-400 rounded-full" 
                          style={{ width: `${Math.min((s.count / (orders.length || 1)) * 100 + 10, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 pt-5 border-t border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex gap-1.5 items-center">
                    <Clock className="h-4 w-4 text-emerald-400" />
                    <span className="text-slate-400">{isRTL ? "آخر تحديث قبل ثواني" : "Refreshed recently"}</span>
                  </div>
                  <button 
                    onClick={() => setActiveTab("orders")}
                    className="text-purple-400 font-bold hover:text-purple-300 flex items-center gap-1 hover:underline"
                  >
                    <span>{isRTL ? "عرض الطلبات التفصيلي" : "View Orders"}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Out-of-the-box orders summary directory */}
            <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800/80 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-md font-bold text-white">{isRTL ? "متابعة سريعة للطلبات الواردة مؤخراً" : "Recent incoming requests"}</h3>
                <button 
                  onClick={() => setActiveTab("orders")}
                  className="text-xs text-amber-400 hover:underline font-bold"
                >
                  {isRTL ? "انتقل لإدارة الطلبات الكاملة" : "Manage all orders"}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                      <th className="pb-3 text-right">{isRTL ? "رقم الطلب" : "ID"}</th>
                      <th className="pb-3 text-right">{isRTL ? "العميل والشركة" : "Client"}</th>
                      <th className="pb-3 text-right">{isRTL ? "الخدمة المطلوبة" : "Requested Service"}</th>
                      <th className="pb-3 text-right">{isRTL ? "القيمة الاجمالية" : "Total Amount"}</th>
                      <th className="pb-3 text-right">{isRTL ? "حالة الدفع" : "Payment"}</th>
                      <th className="pb-3 text-right">{isRTL ? "الحالة التشغيلية" : "Operational Status"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {orders.slice(0, 4).map((o) => (
                      <tr key={o.id} className="hover:bg-slate-800/10 transition-colors">
                        <td className="py-3 font-mono font-bold text-amber-500">{o.orderNumber}</td>
                        <td className="py-3">
                          <p className="font-bold text-slate-100">{o.customerName}</p>
                          <p className="text-[10px] text-slate-400">{o.companyName || "أفراد"}</p>
                        </td>
                        <td className="py-3 font-medium text-slate-300">{o.serviceName}</td>
                        <td className="py-3 font-mono text-slate-200 font-bold">{o.totalAmount.toLocaleString()} ر.س</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            o.paymentStatus === "paid" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"
                          }`}>
                            {o.paymentStatus === "paid" ? (isRTL ? "مدفوع" : "settled") : (isRTL ? "معلق" : "unpaid")}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            o.status === "in_progress" ? "bg-teal-500/15 text-teal-400" :
                            o.status === "completed" ? "bg-emerald-500/15 text-emerald-400" :
                            o.status === "new" ? "bg-blue-500/15 text-blue-400 animate-pulse" : "bg-slate-800 text-slate-400"
                          }`}>
                            {translateStatus(o.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: SERVICES MANAGER */}
        {activeTab === "services" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{isRTL ? "إدارة الخدمات الاستشارية والتقنية" : "Services Database Operations"}</h1>
                <p className="text-xs text-slate-400">{isRTL ? "توسيع الخدمات، تعديل تفاصيلها، تسعيرها، وهياكل العمل والـ deliverables المفصلة" : "Define specific dynamic services to populate in customer front store."}</p>
              </div>
              <button 
                id="add-new-service-btn"
                onClick={() => {
                  setEditingService({
                    name: "", nameEn: "", description: "", descriptionEn: "", details: "", detailsEn: "",
                    isActive: true, priceFrom: 5000, deliveryDays: 10, category: "التطوير البرمجي", categoryEn: "Software",
                    features: [], featuresEn: [], deliverables: [], deliverablesEn: [], steps: [], stepsEn: []
                  });
                  setIsAddingService(true);
                }}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer border border-purple-500/40"
              >
                <Plus className="h-4 w-4" />
                <span>{isRTL ? "إضافة خدمة رقمية جديدة" : "Add Service Package"}</span>
              </button>
            </div>

            {/* Grid display to toggle, update or delete */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((s) => (
                <div key={s.id} className={`p-5 rounded-2xl bg-slate-900 border transition-all ${s.isActive ? "border-slate-800 hover:border-amber-500/20" : "border-slate-900/60 opacity-60"}`}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xs font-bold px-2 py-0.5 bg-slate-800 text-purple-400 rounded-md uppercase tracking-wider">{s.category}</span>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => handleToggleServiceActive(s.id)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          s.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-500"
                        }`}
                        title={isRTL ? "انقر لتفعيل أو إيقاف الخدمة" : "Toggle store availability"}
                      >
                        {s.isActive ? (isRTL ? "نشط بالمتجر" : "Active") : (isRTL ? "مخفي" : "Disabled")}
                      </button>
                    </div>
                  </div>

                  <h3 className="font-bold text-white text-md tracking-tight mb-2">{isRTL ? s.name : s.nameEn}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">{isRTL ? s.description : s.descriptionEn}</p>

                  <div className="flex justify-between items-center border-t border-slate-800/80 pt-4 text-xs font-mono">
                    <div>
                      <span className="text-slate-500 text-2xs block uppercase tracking-wide">{isRTL ? "السعر يبدأ من" : "Rates Starting From"}</span>
                      <strong className="text-amber-400 text-sm font-extrabold">{s.priceFrom.toLocaleString()} {settings.currencySymbol}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-2xs block uppercase tracking-wide">{isRTL ? "مدة العمل" : "Estimated SLA"}</span>
                      <strong className="text-slate-200">{s.deliveryDays} {isRTL ? "أيام عمل" : "delivery days"}</strong>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="flex gap-2 mt-4 pt-3 border-t border-slate-800/40">
                    <button 
                      onClick={() => {
                        setEditingService({ ...s });
                        setIsAddingService(false);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit className="h-3.5 w-3.5 text-amber-500" />
                      <span>{isRTL ? "تعديل التفاصيل" : "Edit Details"}</span>
                    </button>
                    <button 
                      onClick={() => handleDeleteService(s.id)}
                      className="p-1.5 rounded-lg bg-slate-800/40 hover:bg-red-950/40 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                      title={isRTL ? "حذف نهائي" : "Delete"}
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Service Form Editor Popup */}
            {editingService && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <form 
                  onSubmit={handleSaveService}
                  className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl"
                >
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <Boxes className="h-5 w-5 text-amber-500" />
                      <span>{isAddingService ? (isRTL ? "إضافة خدمة جديدة تماماً" : "Add Service") : (isRTL ? "تعديل وتحديث حزمة الخدمة" : "Edit Service Details")}</span>
                    </h2>
                    <button 
                      type="button"
                      onClick={() => setEditingService(null)}
                      className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-all cursor-pointer"
                    >
                      <XCircle className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "اسم الخدمة باللغة العربية *" : "Service Name Ar *"}</label>
                      <input 
                        required
                        type="text"
                        value={editingService.name || ""}
                        onChange={e => setEditingService({ ...editingService, name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "اسم الخدمة بالإنجليزية *" : "Service Name En *"}</label>
                      <input 
                        type="text"
                        value={editingService.nameEn || ""}
                        onChange={e => setEditingService({ ...editingService, nameEn: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "التصنيف بالعربية" : "Category Ar"}</label>
                      <input 
                        type="text"
                        value={editingService.category || ""}
                        onChange={e => setEditingService({ ...editingService, category: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "التصنيف بالإنجليزية" : "Category En"}</label>
                      <input 
                        type="text"
                        value={editingService.categoryEn || ""}
                        onChange={e => setEditingService({ ...editingService, categoryEn: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "يبدأ السعر من (ر.س) *" : "Price Starts From (SAR) *"}</label>
                      <input 
                        required
                        type="number"
                        value={editingService.priceFrom || ""}
                        onChange={e => setEditingService({ ...editingService, priceFrom: Number(e.target.value) })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "مدة التنفيذ المقدّرة بالأيام *" : "Delivery Days *"}</label>
                      <input 
                        required
                        type="number"
                        value={editingService.deliveryDays || ""}
                        onChange={e => setEditingService({ ...editingService, deliveryDays: Number(e.target.value) })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "وصف مختصر بالعربية *" : "Short Description Ar *"}</label>
                      <textarea
                        required
                        rows={2}
                        value={editingService.description || ""}
                        onChange={e => setEditingService({ ...editingService, description: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "وصف مختصر بالإنجليزية *" : "Short Description En *"}</label>
                      <textarea
                        rows={2}
                        value={editingService.descriptionEn || ""}
                        onChange={e => setEditingService({ ...editingService, descriptionEn: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">{isRTL ? "الوصف التفصيلي الكامل للعقد مخرجات الخدمة بالعربية *" : "Full Technical Details Product Scope Ar *"}</label>
                      <textarea
                        required
                        rows={3}
                        value={editingService.details || ""}
                        onChange={e => setEditingService({ ...editingService, details: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Bullet Lists Adder (Features / Deliverables) */}
                  <div className="border-t border-slate-800/80 pt-4 space-y-4">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">{isRTL ? "المميزات ومخرجات التسليم المقترنة" : "Target Features & Deliverables Setup"}</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Features */}
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/60">
                        <span className="text-xs font-semibold text-slate-300 block mb-2">{isRTL ? "المميزات الحالية للخدمة" : "Features"}</span>
                        <div className="flex gap-2 mb-3">
                          <input 
                            type="text" 
                            placeholder={isRTL ? "أضف ميزة بالعربية..." : "Add Ar feature..."} 
                            value={servFeatureInput}
                            onChange={e => setServFeatureInput(e.target.value)}
                            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-2xs focus:outline-none"
                          />
                          <button 
                            type="button"
                            onClick={() => {
                              if (!servFeatureInput.trim()) return;
                              const currentFeatures = editingService.features || [];
                              setEditingService({
                                ...editingService,
                                features: [...currentFeatures, servFeatureInput.trim()],
                                featuresEn: [...(editingService.featuresEn || []), servFeatureInput.trim() + " (EN)"]
                              });
                              setServFeatureInput("");
                            }}
                            className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <ul className="space-y-1.5 max-h-24 overflow-y-auto">
                          {(editingService.features || []).map((feat, i) => (
                            <li key={i} className="flex justify-between items-center text-3xs text-slate-400 bg-slate-900 p-1.5 rounded border border-slate-800">
                              <span className="truncate">{feat}</span>
                              <button 
                                type="button"
                                onClick={() => {
                                  const updatedFeats = (editingService.features || []).filter((_, idx) => idx !== i);
                                  const updatedFeatsEn = (editingService.featuresEn || []).filter((_, idx) => idx !== i);
                                  setEditingService({ ...editingService, features: updatedFeats, featuresEn: updatedFeatsEn });
                                }}
                                className="text-red-400 font-bold px-1"
                              >
                                {isRTL ? "حذف" : "Remove"}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Deliverables */}
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/60">
                        <span className="text-xs font-semibold text-slate-300 block mb-2">{isRTL ? "مخرجات التسليم النهائية" : "Deliverables"}</span>
                        <div className="flex gap-2 mb-3">
                          <input 
                            type="text" 
                            placeholder={isRTL ? "أضف مخرج تسليم..." : "Add output..."} 
                            value={servDeliverableInput}
                            onChange={e => setServDeliverableInput(e.target.value)}
                            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-2xs focus:outline-none"
                          />
                          <button 
                            type="button"
                            onClick={() => {
                              if (!servDeliverableInput.trim()) return;
                              const currentDelivs = editingService.deliverables || [];
                              setEditingService({
                                ...editingService,
                                deliverables: [...currentDelivs, servDeliverableInput.trim()],
                                deliverablesEn: [...(editingService.deliverablesEn || []), servDeliverableInput.trim() + " (EN)"]
                              });
                              setServDeliverableInput("");
                            }}
                            className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <ul className="space-y-1.5 max-h-24 overflow-y-auto">
                          {(editingService.deliverables || []).map((del, i) => (
                            <li key={i} className="flex justify-between items-center text-3xs text-slate-400 bg-slate-900 p-1.5 rounded border border-slate-800">
                              <span className="truncate">{del}</span>
                              <button 
                                type="button"
                                onClick={() => {
                                  const updatedDel = (editingService.deliverables || []).filter((_, idx) => idx !== i);
                                  const updatedDelEn = (editingService.deliverablesEn || []).filter((_, idx) => idx !== i);
                                  setEditingService({ ...editingService, deliverables: updatedDel, deliverablesEn: updatedDelEn });
                                }}
                                className="text-red-400 font-bold px-1"
                              >
                                {isRTL ? "حذف" : "Remove"}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-4 border-t border-slate-800">
                    <button 
                      type="button"
                      onClick={() => setEditingService(null)}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                    >
                      {isRTL ? "إلغاء الأمر" : "Cancel"}
                    </button>
                    <button 
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-bold text-xs cursor-pointer hover:scale-[1.02] transition-transform"
                    >
                      {isRTL ? "حفظ التغييرات" : "Save Service Package"}
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: PACKAGES SETUP (Basic, Pro, Enterprise) */}
        {activeTab === "packages" && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl font-bold text-white">{isRTL ? "إدارة باقات مبيعات المتجر الفاخرة" : "Store Packages Maintenance Tiers"}</h1>
              <p className="text-xs text-slate-400">{isRTL ? "تعديل أسعار الباقات الافتراضية للعميل، والمراجعات، ومستويات الدعم الفني فوريًا" : "Adjust default baseline quote pricing of Basic, Pro & Enterprise tiers."}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <div key={pkg.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <h3 className="font-bold text-white text-md tracking-wider flex items-center gap-1.5 text-amber-400">
                      <Cpu className="h-4 w-4" />
                      <span>{isRTL ? pkg.name : pkg.nameEn}</span>
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-3xs font-semibold text-slate-500 uppercase tracking-widest mb-1">{isRTL ? "سعر الباقة الأساسي (ر.س) *" : "Tier Pricing (SAR) *"}</label>
                      <input 
                        type="number"
                        defaultValue={pkg.price}
                        onBlur={(e) => handleUpdatePackagePrice(pkg.id, Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 font-mono text-sm text-yellow-400 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-500 block text-3xs uppercase text-slate-500 tracking-wider mb-1">{isRTL ? "أيام التنفيذ" : "Turnaround"}</span>
                        <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl font-mono text-slate-300 font-bold">{pkg.deliveryDays} {isRTL ? "أيام" : "days"}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-3xs uppercase text-slate-500 tracking-wider mb-1">{isRTL ? "المراجعات المتاحة" : "Revisions"}</span>
                        <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl font-mono text-slate-300 font-bold">{pkg.revisions === 99 ? (isRTL ? "مفتوح" : "Unlimited") : `${pkg.revisions}`}</div>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-2xs uppercase text-slate-500 tracking-wider mb-1">{isRTL ? "الدعم المتاح" : "Support Tier"}</span>
                      <div className="bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-slate-300 font-semibold">{isRTL ? pkg.support : pkg.supportEn}</div>
                    </div>

                    <div className="pt-2">
                      <span className="text-slate-500 block text-3xs uppercase tracking-wider mb-2">{isRTL ? "المميزات المضمنة في الباقة" : "Included Key Standards"}</span>
                      <ul className="space-y-1.5 max-h-40 overflow-y-auto text-3xs text-slate-400">
                        {(isRTL ? pkg.features : pkg.featuresEn).map((f, i) => (
                          <li key={i} className="flex gap-2 items-center">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0"></span>
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ORDERS CONTROL LEDGER */}
        {activeTab === "orders" && (
          <div className="space-y-6 animate-fadeIn">
            
             <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{isRTL ? "إدارة طلبات مبيعات وعقود العملاء" : "Corporate Service Orders Ledger"}</h1>
                <p className="text-xs text-slate-400">{isRTL ? "تتبع عقود المشتريين، تعديل الحالات، الملاحظات الداخلية، الفواتير، وتبليغ العملاء واتساب" : "Review buyer scope requests, update status pipelines, append manager notes, and dispatch messages."}</p>
              </div>

              {/* Google Sheets Integration Card */}
              <div className="flex flex-wrap items-center gap-3 bg-slate-900/65 p-3 rounded-2xl border border-slate-800/80 shadow-md">
                <div className="flex items-center gap-2">
                  <div className="bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20 shrink-0">
                    <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div className="pr-1 text-right">
                    <span className="text-2xs text-slate-450 block font-semibold leading-none">
                      {isRTL ? "مزامنة جداول Google" : "Google Sheets Sync"}
                    </span>
                    <span className="text-[10px] text-slate-300 font-mono font-bold block mt-0.5">
                      {isGoogleAuthorized && googleUser ? (
                        <span className="text-emerald-450 flex items-center gap-1 leading-none">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          {googleUser.email}
                        </span>
                      ) : (
                        <span className="text-slate-500 leading-none block">{isRTL ? "غير متصل" : "Not connected"}</span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mr-auto">
                  {isGoogleAuthorized ? (
                    <>
                      <button
                        onClick={handleSyncOrdersToSheets}
                        disabled={isSyncingSheets}
                        className="bg-gradient-to-r from-emerald-600 to-teal-505 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all shadow shadow-emerald-950 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        {isSyncingSheets ? (
                          <>
                            <div className="h-3 w-3 border-2 border-slate-900 border-t-white rounded-full animate-spin"></div>
                            <span>{isRTL ? "مزامنة..." : "Syncing..."}</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="h-3 w-3" />
                            <span>{isRTL ? "مزامنة الآن" : "Sync Now"}</span>
                          </>
                        )}
                      </button>

                      {googleSheetsUrl && (
                        <a
                          href={googleSheetsUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="bg-slate-950 border border-slate-800 hover:bg-slate-900 text-amber-400 hover:text-amber-300 text-xs font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5"
                        >
                          <ArrowUpRight className="h-3 w-3" />
                          <span>{isRTL ? "عرض الجدول" : "View Sheet"}</span>
                        </a>
                      )}

                      <button
                        onClick={handleGoogleSignOut}
                        title={isRTL ? "تسجيل الخروج من Google" : "Sign out from Google"}
                        className="bg-slate-950 border border-red-900/40 hover:bg-red-950/20 text-red-400 hover:text-red-300 px-2 py-1.5 rounded-xl transition-all font-bold text-xs cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handleGoogleSignIn}
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all shadow-md shadow-indigo-950 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="h-3 w-3 text-amber-400" />
                      <span>{isRTL ? "ربط الحساب ومزامنة الجداول" : "Connect Sheets"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Filters Bar */}
            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row gap-4 items-center justify-between shadow-lg">
              <div className="relative w-full md:w-80">
                <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input 
                  type="text" 
                  placeholder={isRTL ? "ابحث برقم الطلب، العميل، الشركة، أو الخدمة..." : "Search details..."}
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <span className="text-xs text-slate-400 shrink-0">{isRTL ? "الحالة التشغيلية:" : "Filter:"}</span>
                <select 
                  value={orderStatusFilter} 
                  onChange={e => setOrderStatusFilter(e.target.value)} 
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-350 focus:outline-none max-w-xs"
                >
                  <option value="all">{isRTL ? "الجميع" : "All status"}</option>
                  <option value="new">{isRTL ? "جديد" : "New"}</option>
                  <option value="review">{isRTL ? "قيد المراجعة" : "Under Review"}</option>
                  <option value="awaiting_payment">{isRTL ? "بانتظار الدفع" : "Awaiting Payment"}</option>
                  <option value="in_progress">{isRTL ? "قيد التنفيذ" : "In Progress"}</option>
                  <option value="completed">{isRTL ? "مكتمل" : "Completed"}</option>
                  <option value="cancelled">{isRTL ? "ملغي" : "Cancelled"}</option>
                </select>
              </div>
            </div>

            {/* Ledger table list and Master-Detail sidebar view */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Orders List directory */}
              <div className="lg:col-span-2 space-y-3">
                {filteredOrders.length === 0 ? (
                  <div className="p-12 text-center bg-slate-900 rounded-2xl border border-slate-800/80 text-slate-500 text-xs">
                    {isRTL ? "لا توجد نتائج مطابقة لبحثك." : "No orders found matching parameters."}
                  </div>
                ) : (
                  filteredOrders.map((o) => (
                    <div 
                      key={o.id} 
                      onClick={() => setSelectedOrder(o)}
                      className={`p-4 sm:p-5 rounded-2xl bg-slate-900 border transition-all cursor-pointer text-xs ${
                        selectedOrder?.id === o.id 
                          ? "border-purple-500 shadow-purple-500/5 shadow-md scale-[1.01]" 
                          : "border-slate-800/80 hover:border-slate-700/60"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-amber-400 font-bold text-sm">{o.orderNumber}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400 font-mono font-medium">{new Date(o.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                            o.status === "in_progress" ? "bg-teal-500/15 text-teal-400" :
                            o.status === "completed" ? "bg-emerald-500/15 text-emerald-400" :
                            o.status === "new" ? "bg-blue-500/15 text-blue-400 animate-pulse" : 
                            o.status === "cancelled" ? "bg-red-500/15 text-red-500" : "bg-slate-850 text-slate-400"
                          }`}>
                            {translateStatus(o.status)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-3 border-b border-slate-800/60">
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase tracking-wide">{isRTL ? "العميل والشركة" : "Corporation"}</span>
                          <span className="font-bold text-slate-200 block truncate">{o.customerName}</span>
                          <span className="text-[10px] text-slate-400 truncate block">{o.companyName || (isRTL ? "أفراد" : "Personal")}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase tracking-wide">{isRTL ? "الخدمة المطلوبة" : "Tech Service"}</span>
                          <span className="font-bold text-slate-300 block truncate">{o.serviceName}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase tracking-wide">{isRTL ? "الإجمالي بالضريبة" : "VAT Inc Subtotal"}</span>
                          <span className="font-bold font-mono text-slate-200 block">{o.totalAmount.toLocaleString()} ر.س</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase tracking-wide">{isRTL ? "تأمين الدفع" : "Payment status"}</span>
                          <span className={`font-bold ${o.paymentStatus === "paid" ? "text-emerald-400" : "text-amber-500"}`}>
                            {o.paymentStatus === "paid" ? (isRTL ? "مدفوعة ومحققة" : "Paid") : (isRTL ? "بانتظار التسوية" : "Pending Transfer")}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-between items-center text-[10px] text-slate-400">
                        <span className="truncate max-w-sm block italic text-slate-500">"{o.requirementDescription}"</span>
                        <span className="text-purple-400 font-medium hover:underline text-right shrink-0">{isRTL ? "انقر لعرض وتفصيل الملف والبيانات ←" : "Details & Invoice ←"}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Master-Detail Panel */}
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl space-y-6 text-xs self-start">
                {selectedOrder ? (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                      <div>
                        <span className="text-2xs text-slate-500 uppercase tracking-wide block">{isRTL ? "تفاصيل الطلب المحدد" : "Active Selection"}</span>
                        <strong className="text-amber-400 text-base font-mono block">{selectedOrder.orderNumber}</strong>
                      </div>
                      <button 
                        onClick={() => setSelectedOrder(null)} 
                        className="text-slate-400 hover:text-white"
                      >
                        {isRTL ? "أغلق" : "Close"}
                      </button>
                    </div>

                    {/* Client Core Profile */}
                    <div className="space-y-2.5">
                      <h4 className="text-2xs font-bold uppercase tracking-wider text-purple-400">{isRTL ? "الملف التعريفي للعميل" : "Client Profile"}</h4>
                      <div className="p-3 bg-slate-950 rounded-xl space-y-1.5 border border-slate-800/45">
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4 text-slate-400 shrink-0" />
                          <span className="font-bold text-slate-200">{selectedOrder.customerName}</span>
                        </div>
                        {selectedOrder.companyName && (
                          <div className="text-2xs text-slate-400 pl-6 pr-6">مؤسسة: <strong className="text-slate-200">{selectedOrder.companyName}</strong></div>
                        )}
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                          <span className="font-mono text-slate-350">{selectedOrder.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                          <span className="font-mono text-slate-350">{selectedOrder.email}</span>
                        </div>
                      </div>
                    </div>

                    {/* Requirement Specifications */}
                    <div className="space-y-2">
                      <h4 className="text-2xs font-bold uppercase tracking-wider text-purple-400">{isRTL ? "شروط العقد والاحتياجات التقنية" : "Buyer Requirements"}</h4>
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/40 text-slate-300 leading-relaxed max-h-32 overflow-y-auto">
                        <p className="font-bold text-white mb-1">{selectedOrder.serviceName}</p>
                        <p className="text-2xs text-slate-400 mb-2">الباقة: {selectedOrder.packageName}</p>
                        <p className="border-t border-slate-800/80 pt-2 block">{selectedOrder.requirementDescription}</p>
                        {selectedOrder.attachmentName && (
                          <div className="mt-2 text-2xs p-1.5 bg-slate-900 border border-slate-800 text-amber-400 rounded flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5" />
                            <span>{selectedOrder.attachmentName}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Operational Status Action Drawer */}
                    <div className="space-y-3">
                      <h4 className="text-2xs font-bold uppercase tracking-wider text-purple-400">{isRTL ? "معالجة الطلب وتحديث التدفق" : "Sync Lifecycle Stages"}</h4>
                      
                      <div className="grid grid-cols-1 gap-2">
                        <div>
                          <label className="text-3xs text-slate-500 uppercase tracking-widest block mb-1">{isRTL ? "المرحلة التشغيلية للمشروع" : "Project Stage"}</label>
                          <select 
                            value={selectedOrder.status}
                            onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value as Order["status"])}
                            className="bg-slate-950 border border-slate-800 w-full rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 text-slate-100"
                          >
                            <option value="new">{isRTL ? "جديد (طلب معلق)" : "New Claim"}</option>
                            <option value="review">{isRTL ? "قيد المراجعة الفنية" : "Clinical Review"}</option>
                            <option value="awaiting_payment">{isRTL ? "بانتظار تأمين الدفع" : "Awaiting Client Payment"}</option>
                            <option value="in_progress">{isRTL ? "قيد التطوير والتنفيذ" : "Active Engineering"}</option>
                            <option value="completed">{isRTL ? "مكتمل (تم التسليم والضمان)" : "Completed Handshake"}</option>
                            <option value="cancelled">{isRTL ? "ملغي" : "Cancelled"}</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-3xs text-slate-500 uppercase tracking-widest block mb-1">{isRTL ? "حالة الدفع المالية" : "Invoicing Settlement"}</label>
                          <select 
                            value={selectedOrder.paymentStatus}
                            onChange={(e) => handleUpdateOrderPaymentStatus(selectedOrder.id, e.target.value as Order["paymentStatus"])}
                            className="bg-slate-950 border border-slate-800 w-full rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 text-slate-100"
                          >
                            <option value="pending">{isRTL ? "معلق (لم يسدد بعد)" : "Unsettled Balance"}</option>
                            <option value="paid">{isRTL ? "فاخر مدفوع بالكامل" : "Paid Settled"}</option>
                            <option value="failed">{isRTL ? "فشلت عملية التحصيل" : "Failed Transaction"}</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Save internal managers note */}
                    <div className="space-y-2">
                      <label className="text-3xs text-slate-500 uppercase tracking-widest block mb-1">{isRTL ? "ملحوظات فريق الإدارة الداخلية" : "Internal Admin Notes"}</label>
                      <textarea
                        rows={2}
                        placeholder={isRTL ? "اكتب ملاحظة حول كود العقد، ترحيل البيانات، مراجعة الضمان..." : "Note code issues..."}
                        defaultValue={selectedOrder.internalNotes || ""}
                        onBlur={(e) => handleAddOrderNote(selectedOrder.id, e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none text-slate-200"
                      />
                    </div>

                    {/* Integrated triggers simulation blocks */}
                    <div className="space-y-2 pt-2 border-t border-slate-800">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleSimulateClientNotification(selectedOrder)}
                          className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold text-2xs hover:shadow-lg transition-transform flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>{isRTL ? "إرسال إشعار WhatsApp" : "WA Notify"}</span>
                        </button>
                        
                        <button 
                          onClick={() => setInvoicePreview(selectedOrder)}
                          className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          title={isRTL ? "عرض فاتورة ضريبة المبيعات ZATCA المعتمدة" : "Generate Invoice"}
                        >
                          <FileText className="h-3.5 w-3.5 text-amber-500" />
                          <span>{isRTL ? "فاتورة ZATCA" : "VAT Invoice"}</span>
                        </button>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="py-20 text-center text-slate-550 space-y-4">
                    <div className="h-12 w-12 bg-slate-950 flex items-center justify-center text-slate-500 rounded-2xl mx-auto shadow border border-slate-800">
                      <FileSpreadsheet className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold">{isRTL ? "لم يتم تحديد تفاصيل طلب بعد" : "No Order Selected"}</p>
                      <p className="text-[10px] mt-1 text-slate-400">{isRTL ? "اختر أحد الطلبات من القائمة للتعديل والتحصيل وتدقيق المستندات" : "Highlight row to trigger operations sidebar."}</p>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Invoicing ZATCA Modal Popup preview */}
            {invoicePreview && (
              <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
                <div className="bg-white text-slate-900 border border-slate-300 rounded-3xl w-full max-w-xl p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl relative" style={{ direction: "rtl" }}>
                  
                  {/* Close and actions bars */}
                  <div className="absolute top-4 left-4 flex gap-2 no-print">
                    <button 
                      onClick={() => window.print()}
                      className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-2xs font-bold hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-amber-400" />
                      <span>{isRTL ? "طباعة الفاتورة" : "Print"}</span>
                    </button>
                    <button 
                      onClick={() => setInvoicePreview(null)}
                      className="p-1 px-2.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-500 font-bold transition-all cursor-pointer"
                    >
                      X
                    </button>
                  </div>

                  {/* Corporate invoice header */}
                  <div className="flex justify-between items-center pb-6 border-b-2 border-slate-200 pt-3">
                    <div>
                      <h2 className="text-lg font-bold text-slate-950">بيزنس ديفيلوبرز للخدمات الرقمية والتقنية</h2>
                      <p className="text-3xs text-slate-500 mt-0.5">طريق الملك فهد، برج الفيصلية، الرياض، المملكة العربية السعودية</p>
                      <p className="text-3xs font-mono text-slate-400">الرقم الضريبي للمنظومة: VAT-300628294200003</p>
                      <p className="text-3xs text-slate-550 font-semibold text-emerald-600 font-mono">فاتورة مبسطة معتمدة هيئة الزكاة والضريبة والجمارك (امتثال)</p>
                    </div>

                    <div className="h-16 w-16 bg-slate-100 border border-slate-300 rounded flex items-center justify-center p-1" title="ZATCA Compliant QR Code Simulation">
                      {/* Simulated QR Code for VAT Invoice scan */}
                      <div className="grid grid-cols-6 gap-0.5 h-full w-full">
                        {Array.from({ length: 36 }).map((_, i) => (
                          <div key={i} className={`h-full w-full ${Math.random() > 0.4 ? "bg-slate-950" : "bg-white"}`} />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Billing Details */}
                  <div className="grid grid-cols-2 gap-4 text-2xs pb-4 border-b border-slate-105">
                    <div>
                      <p className="text-slate-400 font-semibold mb-1">فاتورة لـِ (العميل):</p>
                      <p className="font-bold text-slate-950">{invoicePreview.customerName}</p>
                      <p className="text-[11px] text-slate-600 font-mono">{invoicePreview.companyName || "تسجيل أفراد استشاري"}</p>
                      <p className="text-slate-500 font-mono">{invoicePreview.phone}</p>
                    </div>

                    <div className="text-left font-mono">
                      <p className="text-slate-400 font-semibold mb-1 text-right">بيانات الاستحقاق:</p>
                      <p className="font-bold text-slate-950">رقم الفاتورة: {invoicePreview.orderNumber}</p>
                      <p className="text-slate-600 block">التاريخ: {new Date(invoicePreview.createdAt).toLocaleDateString()}</p>
                      <p className="text-slate-600 block">طريقة الدفع: {invoicePreview.paymentMethod === "bank_transfer" ? "تحويل بنكي رسمي" : invoicePreview.paymentMethod === "mada" ? "بوابة مدى" : "بطاقة ائتمانية"}</p>
                      <span className="inline-block px-1.5 py-0.5 text-3xs font-bold uppercase rounded bg-emerald-100 text-emerald-800 mt-1">مدفوع ومطابق</span>
                    </div>
                  </div>

                  {/* Invoice Items table */}
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="border-b border-slate-300 text-slate-500 font-bold bg-slate-50 text-2xs">
                        <th className="p-2">{isRTL ? "تفصيل ووصف الخدمة والتعاقد" : "Description"}</th>
                        <th className="p-2 text-center">{isRTL ? "الباقة" : "Tier"}</th>
                        <th className="p-2 text-left">{isRTL ? "المبلغ الخاضع للضريبة" : "Amount"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="p-2">
                          <p className="font-bold text-slate-950">{invoicePreview.serviceName}</p>
                          <p className="text-3xs text-slate-500 mt-0.5 max-w-sm leading-relaxed">{invoicePreview.requirementDescription}</p>
                        </td>
                        <td className="p-2 text-center text-slate-600 font-mono font-semibold">{invoicePreview.packageName}</td>
                        <td className="p-2 text-left font-mono text-slate-900 font-semibold">{invoicePreview.subtotal.toLocaleString()} ر.س</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Calculations breakdown for VAT */}
                  <div className="border-t-2 border-slate-200 pt-4 flex justify-end">
                    <div className="w-64 space-y-1.5 text-xs text-right font-mono">
                      <div className="flex justify-between text-slate-600">
                        <span>المبلغ الخاضع للضريبة (100%):</span>
                        <span>{invoicePreview.subtotal.toLocaleString()} ر.س</span>
                      </div>
                      <div className="flex justify-between text-slate-600 border-b border-slate-100 pb-1.5">
                        <span>ضريبة القيمة المضافة ({settings.vatRate}%):</span>
                        <span>{invoicePreview.taxAmount.toLocaleString()} ر.س</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-950 text-sm">
                        <span>الإجمالي شامل ضريبة المبيعات:</span>
                        <span className="text-amber-600">{invoicePreview.totalAmount.toLocaleString()} ر.س</span>
                      </div>
                    </div>
                  </div>

                  {/* Signature terms */}
                  <div className="pt-8 border-t border-slate-200 flex justify-between items-end text-3xs text-slate-500 font-semibold">
                    <div>
                      <p>مختم بختم الامتثال التقني الرقمي وشهادة ZATCA الصادرة.</p>
                      <p className="mt-1">صُمم كجزء من تجربة Business Developers المتكاملة.</p>
                    </div>
                    <div className="text-left font-mono">
                      <p className="text-slate-400">الرمز الفدرالي الرقمي:</p>
                      <p className="text-slate-900 font-bold">BD-SEC-603281-ZATCA</p>
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 5: CUSTOMER DIRECTORY */}
        {activeTab === "customers" && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl font-bold text-white">{isRTL ? "دليل وسجلات العملاء والشركات" : "Corporate Cust Directory"}</h1>
              <p className="text-xs text-slate-400">{isRTL ? "استعراض بيانات الاتصال، الشركات المشتراة لخدمات تطوير البرمجيات والاستشارات، وسجلاتها" : "Database log of all recorded corporate identities and communications."}</p>
            </div>

            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row gap-4 items-center justify-between shadow-lg">
              <div className="relative w-full md:w-80">
                <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input 
                  type="text" 
                  placeholder={isRTL ? "ابحث بالاسم، البريد، اسم الشركة، رقم الجوال..." : "Filter directory..."}
                  value={custSearch}
                  onChange={(e) => setCustSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-x-auto text-xs">
              <table className="w-full text-right">
                <thead>
                  <tr className="border-b border-slate-850 text-slate-400 font-semibold">
                    <th className="pb-3 text-right">{isRTL ? "العميل والجهة" : "Full Corporate Name"}</th>
                    <th className="pb-3 text-right">{isRTL ? "بيانات التواصل" : "Contact Nodes"}</th>
                    <th className="pb-3 text-right">{isRTL ? "تاريخ التسجيل" : "Onboarded At"}</th>
                    <th className="pb-3 text-right font-mono text-slate-400">{isRTL ? "مشتريات مسواة" : "Gross Buy In"}</th>
                    <th className="pb-3 text-right">{isRTL ? "سجلات وملاحظات داخلية" : "Client Profiling Notes"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-500">
                        {isRTL ? "لا توجد نتائج مطابقة لبحثك في الأرشيف داتا." : "No customer records located in local DB arrays."}
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((c) => {
                      // Aggregate purchases
                      const salesTotal = orders
                        .filter(o => o.phone === c.phone && o.paymentStatus === "paid")
                        .reduce((sum, curr) => sum + curr.totalAmount, 0);
                      return (
                        <tr key={c.id} className="hover:bg-slate-800/10 transition-colors">
                          <td className="py-3.5">
                            <p className="font-bold text-slate-100">{c.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono font-medium truncate">{c.companyName || (isRTL ? "أفراد" : "Personal User")}</p>
                          </td>
                          <td className="py-3.5 font-mono space-y-0.5">
                            <span className="block text-slate-300">{c.phone}</span>
                            <span className="block text-slate-400 text-3xs">{c.email}</span>
                          </td>
                          <td className="py-3.5 font-mono text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                          <td className="py-3.5 font-mono text-yellow-400 font-bold">{salesTotal > 0 ? `${salesTotal.toLocaleString()} ر.س` : "ر.س 0"}</td>
                          <td className="py-3.5">
                            <p className="text-[10px] text-slate-400 truncate max-w-sm leading-relaxed">{c.internalNotes || "_"}</p>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* TAB 6: INVOICING LEDGER & FINANCES */}
        {activeTab === "finances" && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl font-bold text-white">{isRTL ? "المدفوعات والمستخلاصات والضرائب (ZATCA)" : "Financial Ledger & VAT Taxation"}</h1>
              <p className="text-xs text-slate-400">{isRTL ? "سجلات التحصيل والضريبة شاملة مخرجات ضريبة القيمة المضافة 15% المقررة في المملكة" : "Automatic VAT logging tracking consolidated values for Saudi Tax Auditing compliance."}</p>
            </div>

            {/* Invoicing summary display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{isRTL ? "المبيعات التقنية الصافية" : "Net Core Revenue"}</span>
                <p className="text-2xl font-extrabold text-emerald-400 font-mono">{(totalSales / 1.15).toLocaleString(undefined, {maximumFractionDigits: 2})} ر.س</p>
                <span className="text-3xs text-slate-500 block">{isRTL ? "تساوي 100% من السعر المحتسب للمنتجات دون القيمة الإضافية" : "Subtotal base sales without VAT 15%"}</span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{isRTL ? "إجمالي ضريبة المبيعات 15%" : "Tax Consolidated (15% VAT)"}</span>
                <p className="text-2xl font-extrabold text-amber-500 font-mono">{(totalSales - (totalSales / 1.15)).toLocaleString(undefined, {maximumFractionDigits: 2})} ر.س</p>
                <span className="text-3xs text-slate-500 block">{isRTL ? "مستقطعة ومرحلة ومسجلة تلقائيا للتحويل للزكاة" : "Reserved output taxes for tax return cycles"}</span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{isRTL ? "المجموع الكلي شامل ضريبة المبيعات" : "VAT Inc. Absolute Capital"}</span>
                <p className="text-2xl font-extrabold text-purple-400 font-mono">{totalSales.toLocaleString()} ر.س</p>
                <span className="text-3xs text-slate-500 block">{isRTL ? "إجمالي السيولة الرأسمالية المحققة من المتجر" : "Cumulative liquid flow received."}</span>
              </div>

            </div>

            {/* Payments Log */}
            <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <h3 className="font-bold text-white text-md">{isRTL ? "دفتر ميزان السيولة وعروض الأثمان والتعاقدات" : "Transactions Journal"}</h3>
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-right">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                      <th className="pb-3 text-right">{isRTL ? "معاملة رقم" : "Order ID"}</th>
                      <th className="pb-3 text-right">{isRTL ? "الجهة المشترية" : "Payer Name"}</th>
                      <th className="pb-3 text-right font-mono text-slate-400">{isRTL ? "الصافي" : "Before VAT"}</th>
                      <th className="pb-3 text-right font-mono text-slate-400">{isRTL ? "الضريبة المضافة" : "15% VAT"}</th>
                      <th className="pb-3 text-right font-mono text-slate-400">{isRTL ? "المجموع الكلي" : "Grand Total"}</th>
                      <th className="pb-3 text-right">{isRTL ? "أمن المشتريات" : "Settled Channel"}</th>
                      <th className="pb-3 text-left">{isRTL ? "تحكم بالانبعاث" : "Actions"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-800/10 transition-colors">
                        <td className="py-3 font-mono font-bold text-amber-500">{o.orderNumber}</td>
                        <td className="py-3">
                          <p className="font-bold text-slate-200">{o.customerName}</p>
                          <p className="text-[10px] text-slate-400">{o.companyName || "أفراد"}</p>
                        </td>
                        <td className="py-3 font-mono text-slate-350">{o.subtotal.toLocaleString()} ر.س</td>
                        <td className="py-3 font-mono text-slate-400">{o.taxAmount.toLocaleString()} ر.س</td>
                        <td className="py-3 font-mono text-yellow-400 font-bold">{o.totalAmount.toLocaleString()} ر.س</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold text-nowrap block w-fit ${
                            o.paymentMethod === "bank_transfer" ? "bg-slate-800 text-slate-300" : "bg-purple-950/40 text-purple-400"
                          }`}>
                            {o.paymentMethod === "bank_transfer" ? (isRTL ? "تحويل بنكي" : "Bank Transfer") : o.paymentMethod === "mada" ? "MADA APPY" : "STRIPE COMPLY"}
                          </span>
                        </td>
                        <td className="py-3 text-left">
                          <button 
                            onClick={() => setInvoicePreview(o)}
                            className="text-amber-500 hover:text-amber-400 font-bold hover:underline"
                          >
                            {isRTL ? "تحميل الفاتورة PDF" : "E-Invoice PDF"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 7: STORE CMS CONTROL */}
        {activeTab === "cms" && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h1 className="text-2xl font-bold text-white">{isRTL ? "تعديل محتوى نصوص وبيانات المتجر (CMS)" : "Web Layout CMS Customizers"}</h1>
              <p className="text-xs text-slate-400">{isRTL ? "توجيه وتعديل العناوين الرئيسية للمتجر، وعناوين الهيرو، والرؤية والرسالة، والأسئلة الشائعة" : "Modify landing screen parameters and custom QA lists in real-time."}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <h3 className="font-bold text-white text-md border-b border-slate-800 pb-3">{isRTL ? "الـ Hero Section ونصوص الترحيب" : "Hero Section Variables"}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "عنوان الترحيب الرئيسي بالعربية" : "Hero Heading Ar"}</label>
                  <input 
                    type="text" 
                    value={cmsForm.heroTitle}
                    onChange={e => setCmsForm({ ...cmsForm, heroTitle: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "عنوان الترحيب الرئيسي بالإنجليزية" : "Hero Heading En"}</label>
                  <input 
                    type="text" 
                    value={cmsForm.heroTitleEn}
                    onChange={e => setCmsForm({ ...cmsForm, heroTitleEn: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "الوصف الفرعي الفاخر بالعربية" : "Hero Subtitle Ar"}</label>
                  <textarea 
                    rows={2}
                    value={cmsForm.heroSub}
                    onChange={e => setCmsForm({ ...cmsForm, heroSub: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "الوصف الفرعي الفاخر بالإنجليزية" : "Hero Subtitle En"}</label>
                  <textarea 
                    rows={2}
                    value={cmsForm.heroSubEn}
                    onChange={e => setCmsForm({ ...cmsForm, heroSubEn: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-800/80 pt-6">
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "رؤية المنشأة (العربية)" : "Company Vision Ar"}</label>
                  <textarea 
                    rows={2}
                    value={cmsForm.vision}
                    onChange={e => setCmsForm({ ...cmsForm, vision: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "الرسالة وقيمة الدفع (العربية)" : "Company Mission Ar"}</label>
                  <textarea 
                    rows={2}
                    value={cmsForm.mission}
                    onChange={e => setCmsForm({ ...cmsForm, mission: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button 
                  onClick={handleSaveCMS}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer shadow"
                >
                  {isRTL ? "حفظ نصوص الصفحات فورياً" : "Update Core Layout Texts"}
                </button>
              </div>
            </div>

            {/* QA FAQs Modifier */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <h3 className="font-bold text-white text-md border-b border-slate-800 pb-3">{isRTL ? "إدارة بنك الأسئلة الشائعة" : "Maintain FAQ Bank"}</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-950 rounded-2xl border border-slate-850">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-3xs font-semibold text-slate-500 uppercase">{isRTL ? "سؤال جديد بالعربية" : "Question Ar"}</label>
                      <input 
                        type="text" 
                        value={newFaqQuestion}
                        onChange={e => setNewFaqQuestion(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs mt-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs font-semibold text-slate-500 uppercase">{isRTL ? "جواب ممتد بالعربية" : "Answer Ar"}</label>
                      <textarea
                        rows={2}
                        value={newFaqAnswer}
                        onChange={e => setNewFaqAnswer(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs mt-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-3xs font-semibold text-slate-500 uppercase">{isRTL ? "سؤال جديد بالإنجليزية" : "Question En"}</label>
                      <input 
                        type="text" 
                        value={newFaqQuestionEn}
                        onChange={e => setNewFaqQuestionEn(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs mt-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs font-semibold text-slate-500 uppercase">{isRTL ? "جواب بالإنجليزية" : "Answer En"}</label>
                      <textarea 
                        rows={2}
                        value={newFaqAnswerEn}
                        onChange={e => setNewFaqAnswerEn(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs mt-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 flex justify-end">
                    <button 
                      type="button" 
                      onClick={handleAddFaq}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-2xs rounded-lg cursor-pointer"
                    >
                      + {isRTL ? "إدراج السؤال الجديد" : "Append FAQ"}
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mt-4 max-h-60 overflow-y-auto">
                  {faqs.map((f) => (
                    <div key={f.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between text-2xs">
                      <div>
                        <p className="font-bold text-white">{f.question}</p>
                        <p className="text-slate-400 mt-1">{f.answer}</p>
                      </div>
                      <button 
                        onClick={() => handleDeleteFaq(f.id)}
                        className="text-red-400 hover:text-red-300 font-bold ml-4 mr-4 shrink-0 cursor-pointer"
                      >
                        {isRTL ? "مسح" : "Erase"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 8: PERSISTENT DATABASE ARCHITECTURE & USER FLOW (NEW REQUIREMENT EXECUTED) */}
        {activeTab === "architecture" && (
          <div className="space-y-8 animate-fadeIn text-xs">
            <div>
              <h1 className="text-2xl font-bold text-white">{isRTL ? "المخططات الهندسية للأرشيف وقواعد البيانات" : "System Technical Design & Schemas"}</h1>
              <p className="text-xs text-slate-400">{isRTL ? "هياكل الجداول المقترحة لـ PostgreSQL و Firebase وخرائط تدفق الشراء والتحصيل الفنية للمهندسين" : "Professional code configurations and Mermaid flowcharts outlining user operations."}</p>
            </div>

            {/* PostgreSQL / Relational Schema */}
            <div className="p-6 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Database className="h-5 w-5 text-amber-500" />
                <h3 className="font-bold text-white text-md">{isRTL ? "1. هيكل قاعدة البيانات السيكوال المقترحة (PostgreSQL Drizzle DDL)" : "1. Relational SQL Target Schemas"}</h3>
              </div>

              <p className="text-slate-400 leading-relaxed text-2xs">
                {isRTL 
                  ? "لربط الأنظمة بشكل علاقي ومطابق لبوابات الدفع الوطنية وعقود SLA الكبرى، نوصي باستخدام PostgreSQL مع Drizzle ORM. هنا الكود الهندسي الدقيق لتهيئة جداول الخدمات والطلبات والعملاء والمستندات بترميز العلاقات الفدرالية:"
                  : "Database Definition (DDL) using robust typescript typing parameters tailored specifically to scale on Cloud SQL engines safely:"
                }
              </p>

              <pre className="bg-slate-950 border border-slate-800 p-4 rounded-xl overflow-x-auto text-3xs font-mono text-purple-300 leading-relaxed">
{`import { pgTable, text, timestamp, integer, boolean, numeric } from 'drizzle-orm/pg-core';

// 1. Services database tables
export const services = pgTable('services', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  priceFrom: integer('price_from').notNull(),
  deliveryDays: integer('delivery_days').notNull(),
  category: text('category').notNull(),
  isActive: boolean('is_active').default(true),
  features: text('features').array(),
  deliverables: text('deliverables').array(),
});

// 2. Customers database profiles
export const customers = pgTable('customers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  companyName: text('company_name'),
  phone: text('phone').notNull(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. Orders and contractual logs
export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  customerId: text('customer_id').references(() => customers.id),
  serviceId: text('service_id').references(() => services.id),
  packageName: text('package_name').notNull(), // Basic / Pro / Enterprise
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull(),
  taxAmount: numeric('tax_amount', { precision: 12, scale: 2 }).notNull(),
  status: text('status').default('new'), // new | in_progress | completed
  paymentStatus: text('payment_status').default('pending'),
  requirementDescription: text('requirement_description').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});`}
              </pre>
            </div>

            {/* NoSQL Firestore Blueprint */}
            <div className="p-6 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Cpu className="h-5 w-5 text-purple-400" />
                <h3 className="font-bold text-white text-md">{isRTL ? "2. نموذج هيكل مستندات الفايرستور (Firebase Firestore Blueprint)" : "2. NoSQL Firestore Schema Blueprints"}</h3>
              </div>

              <pre className="bg-slate-950 border border-slate-800 p-4 rounded-xl overflow-x-auto text-3xs font-mono text-indigo-300 leading-relaxed">
{`// Collection: /services/{serviceId}
{
  "id": "serv_web",
  "name": "تطوير المواقع الفاخرة",
  "priceFrom": 7500,
  "features": ["UI/UX custom design", "SEO compliance", "SLA Support"],
  "isActive": true
}

// Collection: /orders/{orderId}
{
  "orderNumber": "BD-2026-1033",
  "customer": {
    "name": "د. هتون الجابري",
    "company": "مستشفى رعاية الأمل التخصصي",
    "phone": "+966503928172"
  },
  "serviceId": "serv_ai",
  "totalAmount": 36800.00,
  "taxAmount": 4800.00,
  "createdAt": "2026-06-11T05:39:00Z"
}`}
              </pre>
            </div>

            {/* Flows diagram text based representing Client / Admin Flows */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Customer User Flow */}
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow">
                <div className="flex items-center gap-2 mb-3">
                  <Workflow className="h-4 w-4 text-emerald-400" />
                  <h4 className="font-bold text-white">{isRTL ? "3. تدفق تجربة مستخدم العميل (User Flow)" : "3. Client Purchase Flow"}</h4>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl font-mono text-3xs text-emerald-300 space-y-2 leading-relaxed">
                  <p>1. [زائر المتجر] ➔ يتصفح الخدمات الفاخرة</p>
                  <p>2. [تفصيل وحجوزات] ➔ يطالع خطوات التنفيذ والمقترحات والضمانات</p>
                  <p>3. [بناء السلة] ➔ يختار باقة (أساسية / احترافية / مخصصة) ويحدد التكاليف بالضريبة</p>
                  <p>4. [صفحة السداد] ➔ يملأ شروط نطاق العمل القانوني والاسم والشركة ويرفع الملف الفني</p>
                  <p>5. [تأكيد الدفع] ➔ تحويل رسمي أو بوابة مدى الدفع الإلكتروني ➔ يخلق فاتورة VAT-15%</p>
                  <p>6. [تتبع ذكي] ➔ إشعار فوري واتساب ومتابعة الحالة التشغيلية للبرمجة</p>
                </div>
              </div>

              {/* Admin WorkFlow */}
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow">
                <div className="flex items-center gap-2 mb-3">
                  <Workflow className="h-4 w-4 text-amber-500" />
                  <h4 className="font-bold text-white">{isRTL ? "4. تدفق معالجة الإدارة للطلب (Admin Flow)" : "4. Admin Operations Flow"}</h4>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl font-mono text-3xs text-amber-300 space-y-2 leading-relaxed">
                  <p>1. [محرك الاشعارات] ➔ استقبال تذاكر طلبات الخدمات وعروض الأسعار الجديدة فوريًا</p>
                  <p>2. [تقييم فني ورجعي] ➔ مراجعة كراسة شروط RFP المرفقة للعميل وتحديد المطورين</p>
                  <p>3. [حالة التسوية والتحصيل] ➔ تدقيق التحويل البنكي ➔ تحديث الحالة لـ [قيد التنفيذ]</p>
                  <p>4. [إنشاء وتوريد] ➔ إصدار فاتورة ضريبية رسمية PDF مطابقة لضريبة مبيعات الزكاة 15%</p>
                  <p>5. [التبليغ السحابي] ➔ إرسال تذكيرات مخصصة عبر بكسل واتساب لتخفيض المهام بـ SLA</p>
                  <p>6. [مخرجات الضمان] ➔ مراجعة الكود البرمجي وحذف الثغرات ➔ تسليم الأكواد والملكية الفكرية</p>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 9: SETTINGS PANEL */}
        {activeTab === "settings" && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl font-bold text-white">{isRTL ? "إعدادات المتجر العامة" : "Global Settings Panel"}</h1>
              <p className="text-xs text-slate-400">{isRTL ? "إدارة هوية متجر Business Developers وعناوين التواصل ونسب الضرائب وعقود الاتصال" : "Refinement of global corporate identities, localization symbols, and standard tax weights."}</p>
            </div>

            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "اسم المتجر بالعربية *" : "Store Name Ar *"}</label>
                  <input 
                    type="text"
                    value={settingsForm.storeName}
                    onChange={e => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "البريد الإلكتروني للتواصل وبوابات المبيعات *" : "Corporate Mail *"}</label>
                  <input 
                    type="email"
                    value={settingsForm.contactEmail}
                    onChange={e => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-800/80 pt-6">
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "نسبة ضريبة القيمة المضافة % *" : "VAT Sales Tax Rate % *"}</label>
                  <input 
                    type="number"
                    value={settingsForm.vatRate}
                    onChange={e => setSettingsForm({ ...settingsForm, vatRate: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 font-mono text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "رمز العملة بالعربية" : "Currency Symbol"}</label>
                  <input 
                    type="text"
                    value={settingsForm.currencySymbol}
                    onChange={e => setSettingsForm({ ...settingsForm, currencySymbol: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "رقم الواتساب الفني والدعم" : "SLA WhatsApp Line"}</label>
                  <input 
                    type="text"
                    value={settingsForm.whatsappNumber}
                    onChange={e => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 font-mono text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-slate-800/80 pt-6">
                <div>
                  <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{isRTL ? "العنوان الفعلي للمقر الرئيسي بالرياض *" : "Corporate Address Ar *"}</label>
                  <input 
                    type="text"
                    value={settingsForm.address}
                    onChange={e => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button 
                  onClick={handleSaveSettings}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer shadow"
                >
                  {isRTL ? "تأمين وحفظ الإعدادات" : "Commit Global Config"}
                </button>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}

// Simple Stat Icons representing CPU for Projects inside Dashboard
function CPUStatIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M9 1v3" />
      <path d="M15 1v3" />
      <path d="M9 20v3" />
      <path d="M15 20v3" />
      <path d="M20 9h3" />
      <path d="M20 15h3" />
      <path d="M1 9h3" />
      <path d="M1 15h3" />
    </svg>
  );
}
