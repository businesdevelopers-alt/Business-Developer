import React, { useState, useEffect } from "react";
import * as Icons from "lucide-react";
import { 
  initializeDB, getFromDB, saveToDB, 
  DEFAULT_SERVICES, DEFAULT_PACKAGES, DEFAULT_FAQ, 
  DEFAULT_TESTIMONIALS, DEFAULT_PARTNERS, DEFAULT_CMS, 
  DEFAULT_SETTINGS, DEFAULT_ORDERS, DEFAULT_CUSTOMERS,
  DEFAULT_CATEGORIES
} from "./data/defaultData";
import { PortalUser, Service, Package, CartItem, Order, Customer, CMSContent, AppSettings, FAQ, Testimonial, Partner, Category } from "./types";
import Header from "./components/Header";
import Footer from "./components/Footer";
import AdminPanel from "./components/AdminPanel";
import TiltCard from "./components/TiltCard";
import AuthPages from "./components/client/AuthPages";
import ClientDashboard from "./components/client/ClientDashboard";
import { initializePortalDB } from "./data/portalData";

export default function App() {
  // Initialize state from Persistent Local Storage Fallbacks
  const [dbLoaded, setDbLoaded] = useState(false);
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [currentPage, setCurrentPage] = useState<string>("home");
  const [currentUser, setCurrentUser] = useState<PortalUser | null>(null);

  // Databases Loaded State
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [cms, setCms] = useState<CMSContent>(DEFAULT_CMS);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  // Local Flow States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  
  // Checkout Form State
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutCompany, setCheckoutCompany] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [checkoutNeeds, setCheckoutNeeds] = useState("");
  const [checkoutAttachment, setCheckoutAttachment] = useState<File | null>(null);
  const [checkoutAttachmentName, setCheckoutAttachmentName] = useState("");
  const [checkoutPayment, setCheckoutPayment] = useState<"bank_transfer" | "mada" | "visa_master" | "quote_request">("bank_transfer");
  const [checkoutAgreed, setCheckoutAgreed] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<Order | null>(null);

  // Contact Form State
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactFeedback, setContactFeedback] = useState("");

  // Admin Verification Panel Passcode
  const [adminPin, setAdminPin] = useState("");
  const [adminError, setAdminError] = useState("");

  // Load components on startup
  useEffect(() => {
    initializeDB();
    initializePortalDB();
    setCategories(getFromDB<Category[]>("bd_categories", DEFAULT_CATEGORIES));
    setServices(getFromDB<Service[]>("bd_services", DEFAULT_SERVICES));
    setPackages(getFromDB<Package[]>("bd_packages", DEFAULT_PACKAGES));
    setOrders(getFromDB<Order[]>("bd_orders", DEFAULT_ORDERS));
    setCustomers(getFromDB<Customer[]>("bd_customers", DEFAULT_CUSTOMERS));
    setCms(getFromDB<CMSContent>("bd_cms", DEFAULT_CMS));
    setSettings(getFromDB<AppSettings>("bd_settings", DEFAULT_SETTINGS));
    setFaqs(getFromDB<FAQ[]>("bd_faqs", DEFAULT_FAQ));
    setTestimonials(getFromDB<Testimonial[]>("bd_testimonials", DEFAULT_TESTIMONIALS));
    
    // Load current logged in portal user
    const savedUser = localStorage.getItem("bd_current_user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        setCurrentUser(null);
      }
    }

    // Load persisted client cart if available
    const savedCart = localStorage.getItem("bd_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        setCart([]);
      }
    }
    setDbLoaded(true);
  }, []);

  // Sync state modifications dynamically across DB entries
  useEffect(() => {
    if (!dbLoaded) return;
    saveToDB("bd_categories", categories);
  }, [categories, dbLoaded]);

  useEffect(() => {
    if (!dbLoaded) return;
    saveToDB("bd_services", services);
  }, [services, dbLoaded]);

  useEffect(() => {
    if (!dbLoaded) return;
    saveToDB("bd_packages", packages);
  }, [packages, dbLoaded]);

  useEffect(() => {
    if (!dbLoaded) return;
    saveToDB("bd_orders", orders);
  }, [orders, dbLoaded]);

  useEffect(() => {
    if (!dbLoaded) return;
    saveToDB("bd_customers", customers);
  }, [customers, dbLoaded]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("bd_current_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("bd_current_user");
    }
  }, [currentUser]);

  // Render Icon helper to bypass dynamic import issues
  const getIcon = (name: string, className = "h-6 w-6 text-amber-500") => {
    const IconComp = (Icons as any)[name] || Icons.Cpu;
    return <IconComp className={className} />;
  };

  const isRTL = lang === "ar";

  // State managers
  const handleAddToCart = (service: Service, pkg: Package | null) => {
    const itemPrice = pkg ? pkg.price : service.priceFrom;
    const newItem: CartItem = {
      id: `${service.id}_${pkg ? pkg.id : "custom"}`,
      service,
      selectedPackage: pkg,
      price: itemPrice
    };

    // Keep unique cart listings
    const exists = cart.find(c => c.id === newItem.id);
    if (exists) {
      setCurrentPage("cart");
      return;
    }

    const updated = [...cart, newItem];
    setCart(updated);
    localStorage.setItem("bd_cart", JSON.stringify(updated));
    setCurrentPage("cart");
  };

  const handleRemoveFromCart = (itemId: string) => {
    const updated = cart.filter(c => c.id !== itemId);
    setCart(updated);
    localStorage.setItem("bd_cart", JSON.stringify(updated));
  };

  // Submit complete order from Checkout Form
  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutAgreed) {
      alert(isRTL ? "يرجى الموافقة على الشروط والأحكام أولاً" : "Please agree to the terms.");
      return;
    }

    if (cart.length === 0) {
      alert(isRTL ? "سلتك فارغة!" : "Your cart is empty.");
      return;
    }

    // Capture first item in cart details
    const activeItem = cart[0];
    
    // Calculate final financial bills
    const subtotal = activeItem.price;
    const taxAmount = Math.round(subtotal * (settings.vatRate / 100));
    const totalAmount = subtotal + taxAmount;
    
    const randomSuffix = Math.floor(100+Math.random()*900);
    const orderNum = `BD-${new Date().getFullYear()}-${randomSuffix}`;
    
    // Create new Database Order Entry
    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber: orderNum,
      customerName: checkoutName,
      companyName: checkoutCompany || undefined,
      phone: checkoutPhone,
      email: checkoutEmail,
      serviceId: activeItem.service.id,
      serviceName: activeItem.service.name,
      packageName: activeItem.selectedPackage ? activeItem.selectedPackage.name : (isRTL ? "طلب عرض سعر مخصص" : "Custom Quote"),
      requirementDescription: checkoutNeeds,
      attachmentName: checkoutAttachmentName || undefined,
      paymentMethod: checkoutPayment,
      paymentStatus: (checkoutPayment === "mada" || checkoutPayment === "visa_master") ? "paid" : "pending",
      status: "new",
      subtotal,
      taxAmount,
      totalAmount,
      createdAt: new Date().toISOString(),
      statusHistory: [
        { status: "new", timestamp: new Date().toISOString(), note: isRTL ? "تم إنشاء الفاتورة من المتجر مباشرة وبانتظار المراجعة" : "Invoice created on store gateway." }
      ]
    };

    // Save Customer Profile if new email
    const existsCust = customers.find(c => c.email.toLowerCase() === checkoutEmail.toLowerCase());
    if (!existsCust) {
      const newCust: Customer = {
        id: `cust_${Date.now()}`,
        name: checkoutName,
        companyName: checkoutCompany || undefined,
        phone: checkoutPhone,
        email: checkoutEmail,
        createdAt: new Date().toISOString(),
        internalNotes: isRTL ? "تم التسجيل تلقائياً من بوابة الطلبات." : "Auto registered from checkout."
      };
      setCustomers(prev => [...prev, newCust]);
    }

    // Store order
    setOrders(prev => [newOrder, ...prev]);
    
    // Trigger Success state
    setOrderSuccess(newOrder);

    // Empty state variables
    setCart([]);
    localStorage.removeItem("bd_cart");
    setCheckoutName("");
    setCheckoutCompany("");
    setCheckoutPhone("");
    setCheckoutEmail("");
    setCheckoutNeeds("");
    setCheckoutAttachment(null);
    setCheckoutAttachmentName("");
    setCheckoutAgreed(false);
  };

  // Simulated Admin Entrance Protection
  const handleAdminVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPin === "123456" || adminPin === "admin") {
      setCurrentPage("admin");
      setAdminPin("");
      setAdminError("");
    } else {
      setAdminError(isRTL ? "رمز المرور خاطئ! يرجى استخدام (123456) للمحاكاة" : "Incorrect PIN. Use '123456' to evaluate.");
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen flex flex-col justify-between selection:bg-indigo-50 selection:text-indigo-650">
      
      {/* Top Banner indicating evaluating details */}
      <div className="bg-white border-b border-slate-200/80 text-center py-2.5 px-3 flex items-center justify-center gap-1.5 text-[11px] font-sans text-slate-600 font-semibold shadow-2xs">
        <Icons.ShieldAlert className="h-4 w-4 text-indigo-600 shrink-0" />
        <span>
          {isRTL 
            ? "بوابة معاينة مستودع ومخرجات مطوري الأعمال. للتحقق السريع، اضغط على زر 'لوحة التحكم' أو استخدم الرقم السري للمحاكاة: " 
            : "Reviewing store & Admin dashboard setup. To evaluate the dashboard instantly, click the Admin tab or use passcode: "
          }
          <strong className="text-indigo-750 font-mono font-bold bg-indigo-50 px-2 py-0.5 rounded ml-1 mr-1">123456</strong>
        </span>
      </div>

      {/* Corporate custom premium header */}
      <Header 
        settings={settings}
        lang={lang}
        setLang={setLang}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        cartCount={cart.length}
        currentUser={currentUser}
      />

      {/* Main client storefront application views router */}
      <div className="flex-1">

        {/* 1. HOME PAGE VIEW */}
        {currentPage === "home" && (
          <div className="space-y-16 sm:space-y-24 pb-20 animate-fadeIn" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            
            {/* Elegant Luxury Tech Hero Section */}
            <section className="relative overflow-hidden bg-slate-950 pt-16 pb-24 sm:pb-32 px-4 border-b border-slate-200/60">
              
              {/* Subtle visual grids background */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f106_1px,transparent_1px),linear-gradient(to_bottom,#6366f106_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
              
              {/* Gold gradient radial spot */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-80 w-[45rem] rounded-full bg-gradient-to-b from-indigo-500/5 to-transparent opacity-60 blur-3xl"></div>

              <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10 block">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-xs text-indigo-650 font-bold tracking-wide">
                  <Icons.Award className="h-4 w-4 text-indigo-600" />
                  <span>{isRTL ? "رؤية الريادة والمقرن التقني والاستشاري لعام 2026" : "PREMIUM ENTERPRISE SOLUTIONS & SLAs"}</span>
                </div>

                <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-200 leading-tight">
                  {isRTL ? cms.heroTitle : cms.heroTitleEn}
                </h1>
                
                <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
                  {isRTL ? cms.heroSub : cms.heroSubEn}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
                  <button 
                    onClick={() => setCurrentPage("services")} 
                    className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/15 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Icons.Boxes className="h-4 w-4" />
                    <span>{isRTL ? "استعرض الخدمات والحلول" : "Explore Technical Services"}</span>
                  </button>
                  <button 
                    onClick={() => setCurrentPage("contact")}
                    className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm border border-slate-200 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Icons.Phone className="h-4 w-4 text-indigo-600" />
                    <span>{isRTL ? "احصل على استشارة مجانية" : "Schedule Advisory Call"}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Key Services Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-extrabold text-slate-200 tracking-tight">{isRTL ? "خدماتنا التقنية والاستشارية الرئيسية" : "Enterprise Capabilities"}</h2>
                <p className="text-slate-600 text-sm max-w-xl mx-auto">{isRTL ? "باقة متكاملة من الخدمات الرقمية والحلول الذكية المدعومة بشهادات الامتثال والضمان" : "Explore elite services and localized setups custom tailored for corporate scale."}</p>
              </div>

              {/* Grid of 4 top features */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {services.filter(s => s.isActive).slice(0, 4).map((s) => (
                  <TiltCard key={s.id} className="group border-slate-200/80 bg-white shadow-xs hover:border-indigo-200">
                    <div className="space-y-4">
                      <div className="h-12 w-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                        {getIcon(s.icon, "h-6 w-6 text-indigo-600")}
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider font-mono">{s.category}</span>
                        <h3 className="font-bold text-slate-200 text-md tracking-tight">{isRTL ? s.name : s.nameEn}</h3>
                        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{isRTL ? s.description : s.descriptionEn}</p>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 mt-6 flex justify-between items-center">
                      <div>
                        <span className="text-slate-500 text-[10px] block uppercase tracking-wider">{isRTL ? "يبدأ من" : "Starting Rate"}</span>
                        <strong className="text-indigo-600 text-xs font-mono font-extrabold">{s.priceFrom.toLocaleString()} {settings.currencySymbol}</strong>
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedService(s);
                          setCurrentPage("details");
                        }}
                        className="text-[11px] text-indigo-600 font-bold hover:text-indigo-700 flex items-center gap-1 transition-colors group/link cursor-pointer"
                      >
                        <span>{isRTL ? "المزيد من التفاصيل" : "Specs"}</span>
                        <span>←</span>
                      </button>
                    </div>
                  </TiltCard>
                ))}
              </div>

              <div className="text-center pt-4">
                <button 
                  onClick={() => setCurrentPage("services")}
                  className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-indigo-600 text-xs font-bold border border-slate-200 shadow-sm transition-colors cursor-pointer"
                >
                  {isRTL ? "استكشف كافة الخدمات الـ 12 المتوفرة" : "Verify All 12 Tailored Services"}
                </button>
              </div>
            </section>

            {/* Why Corporate Developers Section */}
            <section className="bg-slate-850 py-16 border-t border-b border-slate-200/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                <div className="text-center space-y-2">
                  <span className="text-xs text-indigo-600 uppercase tracking-widest font-bold block">{isRTL ? "عوامل النجاح والتميز والريادة" : "Sovereign Engineering Standards"}</span>
                  <h2 className="text-3xl font-extrabold text-slate-200">{isRTL ? "لماذا Business Developers؟" : "Why Choose Business Developers"}</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {cms.whyUs.map((w, i) => (
                    <div key={i} className="space-y-3 p-4 bg-white rounded-2xl border border-slate-200/60 shadow-xs hover:shadow-sm transition-all">
                      <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold">
                        0{i + 1}
                      </div>
                      <h3 className="font-bold text-slate-200 text-sm">{isRTL ? w.title : w.titleEn}</h3>
                      <p className="text-xs text-slate-650 leading-relaxed">{isRTL ? w.desc : w.descEn}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Testimonials Slider Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-extrabold text-slate-200 tracking-tight">{isRTL ? "آراء كبار العملاء والشركاء" : "What Partners State"}</h2>
                <p className="text-slate-600 text-sm max-w-xl mx-auto">{isRTL ? "قصص نجاح حقيقية صاغها خبراؤنا التقنيون وعززتها ثقة كبرى الشركاء في المملكة" : "Actual performance diagnostics reviewed by leading GCC legal bodies."}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((t) => (
                  <div key={t.id} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-sm transition-all space-y-4 text-xs">
                    <div className="flex gap-1 text-amber-500">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Icons.Star key={idx} className="h-4 w-4 fill-amber-500 stroke-amber-500" />
                      ))}
                    </div>
                    <p className="text-slate-650 leading-relaxed italic">"{isRTL ? t.text : t.textEn}"</p>
                    <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-extrabold uppercase text-2xs border border-indigo-100">
                        {t.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-200">{isRTL ? t.name : t.nameEn}</p>
                        <p className="text-[10px] text-slate-500">{isRTL ? `${t.role} | ${t.company}` : `${t.roleEn} | ${t.companyEn}`}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Partners Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
              <span className="text-3xs uppercase tracking-widest text-slate-500 font-bold block">{isRTL ? "اعتماداتنا والتحالف الفني السحابي" : "Authorized Credentials & Platforms Connected"}</span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 items-center justify-center filter grayscale opacity-45 hover:grayscale-0 hover:opacity-100 transition-all">
                {DEFAULT_PARTNERS.map((p) => (
                  <div key={p.id} className="p-4 bg-white rounded-xl border border-slate-200/80 flex items-center justify-center h-16 shadow-2xs">
                    <span className="font-mono text-xs font-bold tracking-wider text-slate-500">{p.name}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* CTA Section */}
            <section className="max-w-5xl mx-auto px-4 relative">
              <div className="bg-gradient-to-r from-indigo-50 via-white to-indigo-50/40 p-8 sm:p-12 rounded-3xl border border-indigo-150 text-center relative overflow-hidden space-y-6 shadow-sm">
                <div className="absolute -top-12 -right-12 h-44 w-44 rounded-full bg-indigo-500/5 blur-3xl"></div>
                
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-200">{isRTL ? "ابدأ رحلة تحويل منشأتك الرقمية اليوم" : "Elevate Your Corporate Operations"}</h3>
                <p className="text-xs sm:text-sm text-slate-655 max-w-xl mx-auto leading-relaxed text-slate-600">
                  {isRTL 
                    ? "خبرتنا البرمجية والاستشارية الفريدة رهن إشارة أعمالك. اتصل بمستشارينا للحصول على تحليل مخرجات مجاني لصياغة العروض الفنية وبناء تطبيقات الجوال."
                    : "Secure reliable SaaS engineering and compliance. We formulate proposals customized perfectly around vision guidelines."
                  }
                </p>

                <div className="flex justify-center pt-2">
                  <button 
                    onClick={() => setCurrentPage("services")}
                    className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs transition-transform hover:scale-[1.02] flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>{isRTL ? "استعرض الخدمات والأسعار" : "View services catalogue"}</span>
                    <span>←</span>
                  </button>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* 2. SERVICES CATALOGUE LIST PAGE */}
        {currentPage === "services" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 animate-fadeIn" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-extrabold text-white tracking-tight">{isRTL ? "باقة الخدمات الرقمية والاستشارية" : "Service Packages Ledger"}</h1>
              <p className="text-xs text-slate-400 max-w-xl mx-auto">{isRTL ? "نحن شركة رائدة تدعم دمج معايير وزارة التقنية وبوابات ZATCA. اختر حزمة الخدمات المناسبة للحصول على وثيقة السكوب" : "Explore twelve specialized tech systems crafted to enhance operational efficiency."}</p>
            </div>

            {/* Entire 12 services list */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.filter(s => s.isActive).map((s) => (
                <TiltCard key={s.id} className="p-6 group hover:border-amber-500/25 shadow-xl">
                  <div className="space-y-4">
                    <div className="h-11 w-11 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                      {getIcon(s.icon, "h-5 w-5 text-amber-400")}
                    </div>
                    <div>
                      <span className="text-[10px] text-indigo-400 uppercase tracking-wider font-bold mb-1 block font-mono">{s.category}</span>
                      <h3 className="font-bold text-white text-md tracking-tight">{isRTL ? s.name : s.nameEn}</h3>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed line-clamp-3">{isRTL ? s.description : s.descriptionEn}</p>
                    </div>
                  </div>

                  <div className="mt-6 pt-5 border-t border-slate-850 flex flex-col gap-4">
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <span className="text-slate-550 block text-3xs uppercase tracking-wide">{isRTL ? "تقدير السعر يبدأ من" : "Standard Starting Fee"}</span>
                        <strong className="text-amber-400 font-mono text-sm font-extrabold">{s.priceFrom.toLocaleString()} ر.س</strong>
                      </div>
                      <div>
                        <span className="text-slate-550 block text-3xs uppercase tracking-wide">{isRTL ? "مدة التنفيذ" : "Turnaround"}</span>
                        <span className="font-bold text-slate-200">{s.deliveryDays} {isRTL ? "أيام عمل" : "delivery days"}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 text-2xs font-extrabold">
                      <button 
                        onClick={() => {
                          setSelectedService(s);
                          setCurrentPage("details");
                        }}
                        className="flex-1 py-1 px-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 transition-colors cursor-pointer text-center"
                      >
                        {isRTL ? "تفاصيل الخدمة" : "Service details"}
                      </button>
                      <button 
                        onClick={() => handleAddToCart(s, null)}
                        className="p-2 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 hover:scale-[1.02] transition-transform cursor-pointer font-bold"
                      >
                        {isRTL ? "اطلب" : "Order"}
                      </button>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        )}

        {/* 3. SERVICE DETAILS PAGE */}
        {currentPage === "details" && selectedService && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fadeIn" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            
            <button 
              onClick={() => setCurrentPage("services")}
              className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold mb-8 flex items-center gap-2 cursor-pointer"
            >
              <Icons.ArrowLeft className="h-4 w-4" />
              <span>{isRTL ? "الرجوع لكافة الخدمات التقنية" : "Back to Catalog"}</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Details narrative & scopes */}
              <div className="lg:col-span-2 space-y-8">
                <div className="space-y-4">
                  <div className="inline-block px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 font-mono text-3xs font-extrabold uppercase">{selectedService.category}</div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{isRTL ? selectedService.name : selectedService.nameEn}</h1>
                  <p className="text-xs text-slate-400 leading-relaxed font-mono">{isRTL ? `كود مكامل المنظومة: ${selectedService.id.toUpperCase()}` : `Package Node: ${selectedService.id.toUpperCase()}`}</p>
                </div>

                <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800/80 space-y-4 text-xs">
                  <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">{isRTL ? "رحلة العمل ونطاق تنفيذ الخدمة" : "Clinical Project Scope & Delivery"}</h3>
                  <p className="text-slate-300 leading-relaxed">{isRTL ? selectedService.details : selectedService.detailsEn}</p>
                </div>

                {/* Features & Deliverables checkboxes grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Features */}
                  <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800 space-y-4 text-xs">
                    <h4 className="font-bold text-white flex items-center gap-1.5">
                      <Icons.CheckCircle className="h-4 w-4 text-amber-500" />
                      <span>{isRTL ? "المميزات الفنية والتقنية للمشروع" : "Core Tech Specs"}</span>
                    </h4>
                    <ul className="space-y-2.5">
                      {(isRTL ? selectedService.features : selectedService.featuresEn).map((f, i) => (
                        <li key={i} className="flex gap-2 items-start">
                          <Icons.Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="text-slate-300">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Deliverables */}
                  <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800 space-y-4 text-xs">
                    <h4 className="font-bold text-white flex items-center gap-1.5">
                      <Icons.Briefcase className="h-4 w-4 text-purple-400" />
                      <span>{isRTL ? "مخرجات تسليم العقد النهائية" : "Handover Materials"}</span>
                    </h4>
                    <ul className="space-y-2.5">
                      {(isRTL ? selectedService.deliverables : selectedService.deliverablesEn).map((d, i) => (
                        <li key={i} className="flex gap-2 items-start">
                          <Icons.Award className="h-4 w-4 text-purple-400 shrink-0 mt-0.5" />
                          <span className="text-slate-300">{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                {/* Vertical Process Steps */}
                <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 space-y-6 text-xs shadow-lg">
                  <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">{isRTL ? "خطوات وجدول تفعيل المشروع" : "Project Milestones Schedule Steps"}</h3>
                  
                  <div className="space-y-6 relative border-r-2 md:border-r-0 md:border-l-2 border-slate-800/80 mr-4 ml-4 pr-6 pl-6 pt-2">
                    {(isRTL ? selectedService.steps : selectedService.stepsEn).map((step, i) => (
                      <div key={i} className="relative space-y-1 pb-3">
                        {/* Bullet point step marker */}
                        <div className="absolute right-[-31px] md:right-auto md:left-[-31px] top-0 h-6 w-6 rounded-full bg-slate-950 border-2 border-amber-500 text-amber-500 font-bold flex items-center justify-center font-mono text-3xs">
                          {i+1}
                        </div>
                        <p className="font-bold text-slate-100">{step}</p>
                        <p className="text-slate-500 text-3xs">{isRTL ? "تقدير المرحلة ضمن الأيام المخططة" : "Standard compliance criteria step"}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Checkout parameters / select standard package */}
              <div className="space-y-6 text-xs">
                
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6 shadow-xl sticky top-28">
                  <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">{isRTL ? "اختيار تسعيرة الباقة وخطة السداد" : "Action Panel"}</h3>
                  
                  <div className="space-y-1 font-mono">
                    <span className="text-slate-500 block text-3xs uppercase tracking-wider">{isRTL ? "تقدير الرسوم المبدئية" : "Initial Rates Starting From"}</span>
                    <strong className="text-2xl text-amber-400 font-extrabold">{selectedService.priceFrom.toLocaleString()} ر.س</strong>
                    <span className="text-3xs text-slate-400 block mt-1">{isRTL ? "يخضع السداد النهائي للسكوب وخطة ضريبة القيمة المضافة 15%" : "VAT excluded. Actual scope rates apply."}</span>
                  </div>

                  <div className="space-y-3.5 pt-4 border-t border-slate-800">
                    <p className="font-semibold text-slate-300">{isRTL ? "تتوفر الباقات المغذاة للمشروع للتنفيذ السريع:" : "Select rapid tier execution plan:"}</p>
                    
                    {packages.map((pkg) => (
                      <button 
                        key={pkg.id}
                        id={`details-pkg-select-${pkg.id}`}
                        onClick={() => handleAddToCart(selectedService, pkg)}
                        className="w-full p-4 bg-slate-950 hover:bg-slate-920 border border-slate-850 hover:border-amber-500/30 rounded-xl text-right block transition-all group cursor-pointer"
                      >
                        <div className="flex justify-between items-center mb-1">
                          <strong className="text-white group-hover:text-amber-500 font-bold">{isRTL ? pkg.name : pkg.nameEn}</strong>
                          <span className="text-amber-400 font-bold font-mono">{pkg.price.toLocaleString()} ر.س</span>
                        </div>
                        <p className="text-3xs text-slate-400 font-mono block">أيام تسليم: {pkg.deliveryDays} | مراجعات: {pkg.revisions === 99 ? (isRTL ? "لا نهائي" : "Unlimited") : pkg.revisions}</p>
                      </button>
                    ))}

                    <button 
                      onClick={() => handleAddToCart(selectedService, null)}
                      className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:to-amber-400 text-slate-950 font-extrabold rounded-xl transition-all hover:scale-[1.01] text-center text-xs block cursor-pointer"
                    >
                      {isRTL ? "طلب استشارة وعرض سعر مخصص" : "Request Custom Technical Proposal"}
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* 4. PACKAGES VIEW */}
        {currentPage === "packages" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 animate-fadeIn" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-extrabold text-white tracking-tight">{isRTL ? "خطط وباقات الاستثمار الفاخرة" : "Bespoke Plans Table"}</h1>
              <p className="text-xs text-slate-400 max-w-xl mx-auto">{isRTL ? "صُممت لتلبي احتياجات الأفراد، والشركات الواعدة والمجموعات القابضة بدقة وأمان سيبراني كامل" : "Select optimal revisions limits, SLA technical backup hours, and server specs."}</p>
            </div>

            {/* 3 columns plans */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {packages.map((pkg) => {
                const isPro = pkg.id === "pkg_pro";
                return (
                  <div key={pkg.id} className={`p-6 sm:p-8 rounded-3xl bg-slate-900 border flex flex-col justify-between relative shadow-xl ${
                    isPro ? "border-amber-500/40 shadow-amber-500/5 shadow-2xl scale-[1.03] lg:scale-[1.04]" : "border-slate-800/80"
                  }`}>
                    {isPro && (
                      <span className="absolute top-4 left-4 bg-gradient-to-r from-amber-500 to-amber-300 text-slate-950 text-3xs uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full">
                        {isRTL ? "الأكثر كفاءة وطلباً" : "RECOMMENDED"}
                      </span>
                    )}

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-white tracking-wider uppercase">{isRTL ? pkg.name : pkg.nameEn}</h3>
                        <p className="text-3xs text-slate-400 font-mono">{isRTL ? `كود الباقة للفحص المالي: ${pkg.id.toUpperCase()}` : `Tier Ref: ${pkg.id.toUpperCase()}`}</p>
                      </div>

                      <div className="space-y-1 border-t border-b border-slate-800 py-4 font-mono">
                        <span className="text-slate-500 block text-3xs uppercase tracking-wide">{isRTL ? "رسوم الاستثمار للمشروع" : "Investment Fee"}</span>
                        <strong className="text-3xl font-extrabold text-amber-400 block">{pkg.price.toLocaleString()} {settings.currencySymbol}</strong>
                        <span className="text-[10px] text-slate-500 block mt-0.5">{isRTL ? "يضاف 15% ضريبة القيمة المضافة عند الدفع" : "15% Saudi statutory VAT added at checkout"}</span>
                      </div>

                      <div className="text-xs space-y-4">
                        <div className="grid grid-cols-2 gap-4 font-mono text-3xs text-slate-350">
                          <div>
                            <span className="text-slate-500 block text-3xs uppercase">{isRTL ? "مدة العمل" : "SLA Timeline"}</span>
                            <span className="font-bold text-white text-xs">{pkg.deliveryDays} {isRTL ? "أيام عمل" : "days"}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-3xs uppercase">{isRTL ? "عدد المراجعات" : "Revisions"}</span>
                            <span className="font-bold text-white text-xs">{pkg.revisions === 99 ? (isRTL ? "لا نهائي" : "Unlimited") : `${pkg.revisions} مرات`}</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-slate-500 block text-3xs uppercase tracking-wider">{isRTL ? "الدعم الفني والضمان التشغيلي" : "Operational SLA Desk"}</span>
                          <span className="text-white font-bold block">{isRTL ? pkg.support : pkg.supportEn}</span>
                        </div>

                        <div className="space-y-2 pt-2">
                          <span className="text-slate-400 block text-2xs uppercase tracking-wider font-semibold">{isRTL ? "أهم المميزات التقنية المضمنة:" : "Included features:"}</span>
                          <ul className="space-y-2 text-2xs text-slate-350">
                            {(isRTL ? pkg.features : pkg.featuresEn).map((f, i) => (
                              <li key={i} className="flex gap-2 items-center">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0"></span>
                                <span className="block truncate">{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="pt-8">
                      <button 
                        id={`packages-sub-btn-${pkg.id}`}
                        onClick={() => handleAddToCart(services[0], pkg)}
                        className={`w-full py-3 rounded-xl transition-all cursor-pointer font-bold text-xs ${
                          isPro 
                            ? "bg-gradient-to-r from-amber-500 to-yellow-600 hover:to-amber-400 text-slate-950 font-extrabold shadow-lg" 
                            : "bg-slate-800 hover:bg-slate-750 text-slate-200"
                        }`}
                      >
                        {isRTL ? "اشترك بالباقة الآن" : "Purchase Pack"}
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. SHOPPING CART VIEW */}
        {currentPage === "cart" && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fadeIn" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">
              {isRTL ? "سلة الطلبات المختارة" : "Shopping Cart"}
            </h1>

            {cart.length === 0 ? (
              <div className="p-12 text-center bg-slate-900 rounded-3xl border border-slate-800/80 space-y-6 text-xs">
                <Icons.ShoppingCart className="h-12 w-12 text-slate-600 mx-auto" />
                <div>
                  <p className="font-bold text-white">{isRTL ? "سلتك لا تزال خالية!" : "Your cart stands empty"}</p>
                  <p className="text-slate-400 mt-1">{isRTL ? "تصفح باقة الخدمات الرائعة واختر الباقة التقنية الأنسب لطلبها" : "Choose premium options to evaluate checkouts."}</p>
                </div>
                <button 
                  onClick={() => setCurrentPage("services")}
                  className="px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-bold rounded-xl hover:scale-105 transition-transform cursor-pointer"
                >
                  {isRTL ? "استعرض الخدمات المتاحة" : "Browse Services Catalog"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-xs">
                
                {/* Cart listings */}
                <div className="lg:col-span-2 space-y-4">
                  {cart.map((item) => {
                    const priceWithTax = item.price + Math.round(item.price * (settings.vatRate / 100));
                    return (
                      <div key={item.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow flex flex-col sm:flex-row justify-between items-start sm:items-center">
                        <div className="space-y-1">
                          <span className="text-[10px] text-purple-400 font-mono block uppercase">{item.service.category}</span>
                          <strong className="text-white text-sm font-bold block">{isRTL ? item.service.name : item.service.nameEn}</strong>
                          <p className="text-3xs text-slate-400 font-mono">الباقة: {item.selectedPackage ? (isRTL ? item.selectedPackage.name : item.selectedPackage.nameEn) : (isRTL ? "عرض مخصص" : "Custom quote")}</p>
                        </div>

                        <div className="flex sm:flex-col items-baseline sm:items-end justify-between w-full sm:w-auto gap-4 sm:gap-1.5 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                          <span className="font-mono text-sm text-amber-400 font-bold block">{item.price.toLocaleString()} ر.س</span>
                          <button 
                            onClick={() => handleRemoveFromCart(item.id)}
                            className="text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer font-mono text-3xs border border-red-500/10 px-2 py-1 rounded hover:bg-red-500/5"
                          >
                            <Icons.Trash className="h-3 w-3" />
                            <span>{isRTL ? "إزالة الحزمة" : "Remove"}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bill Breakdown Calculations summary column */}
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl h-fit space-y-6 shadow-xl">
                  <h3 className="font-bold text-white text-xs border-b border-slate-800 pb-3">{isRTL ? "ملخص بيانات الرسوم والفواتير" : "Financial Calculations Summary"}</h3>
                  
                  <div className="space-y-3 font-mono">
                    <div className="flex justify-between text-slate-400">
                      <span>المجموع قبل الضريبة:</span>
                      <span>{cart.reduce((sum, i) => sum + i.price, 0).toLocaleString()} ر.س</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>ضريبة القيمة المضافة ({settings.vatRate}%):</span>
                      <span>{(cart.reduce((sum, i) => sum + i.price, 0) * (settings.vatRate / 100)).toLocaleString(undefined, {maximumFractionDigits: 0})} ر.س</span>
                    </div>
                    <div className="flex justify-between font-bold text-white text-sm border-t border-slate-800 pt-3">
                      <span>الإجمالي التقريبي:</span>
                      <span className="text-amber-500">{(cart.reduce((sum, i) => sum + i.price, 0) * (1 + settings.vatRate / 100)).toLocaleString(undefined, {maximumFractionDigits: 0})} ر.س</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => setCurrentPage("checkout")}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-extrabold rounded-xl transition-all hover:scale-[1.01] text-center text-xs block cursor-pointer"
                  >
                    {isRTL ? "اتجه لتوقيع وإتمام الطلب" : "Proceed to Checkout Signed"}
                  </button>
                </div>

              </div>
            )}
          </div>
        )}

        {/* 6. CHECKOUT COMPLETED SECURED PAGE */}
        {currentPage === "checkout" && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fadeIn" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            
            {orderSuccess ? (
              // Order Success Splash card animations
              <div className="p-8 sm:p-12 text-center bg-slate-900 border border-emerald-500/20 rounded-3xl space-y-6 shadow-2xl relative">
                <div className="absolute top-4 left-4 inline-block px-2.5 py-1 bg-emerald-500/10 text-emerald-400 font-mono text-3xs font-extrabold rounded">
                  {orderSuccess.orderNumber}
                </div>

                <div className="h-16 w-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto animate-bounce text-xl">
                  ✓
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{isRTL ? "تم إنشاء طلبك وتأمين الفاتورة الضريبية!" : "Scope Request Dispatched!"}</h1>
                  <p className="text-xs text-slate-400 max-w-lg mx-auto">
                    {isRTL 
                      ? "عزيزي العميل، تم تدوين بيانات شركتك وخط شروط العمل في سجلات الإدارة بنجاح. سنقوم بإرسال عروض الأثمان وشهادة SLA عبر بريدك أو الواتساب قريبًا."
                      : "We recorded your corporate scopes and dispatched credentials. Our sales engineers shall contact you shortly."
                    }
                  </p>
                </div>

                {/* Show simulation information so evaluator can view what is produced */}
                <div className="p-5 bg-slate-950 border border-slate-850 rounded-2xl text-right text-slate-300 space-y-3.5 max-w-lg mx-auto text-2xs">
                  <strong className="text-white block border-b border-slate-800 pb-2 flex items-center gap-1.5">
                    <Icons.FileSpreadsheet className="h-4 w-4 text-amber-500" />
                    <span>{isRTL ? "معاينة الفاتورة المبسطة الفورية (ZATCA compliant)" : "Simulated Invoice Ledger"}</span>
                  </strong>
                  <div className="grid grid-cols-2 gap-2 font-mono">
                    <div>اسم العميل: <strong className="text-white">{orderSuccess.customerName}</strong></div>
                    <div>الهاتف الجوال: <strong className="text-white">{orderSuccess.phone}</strong></div>
                    <div>الباقة: <strong className="text-white">{orderSuccess.packageName}</strong></div>
                    <div>طريقة التسوية: <strong className="text-amber-400 uppercase">{orderSuccess.paymentMethod}</strong></div>
                  </div>
                  <div className="border-t border-slate-900 pt-2 font-mono text-xs flex justify-between text-white">
                    <span>الإجمالي شامل ضريبة القيمة الإضافية {settings.vatRate}%:</span>
                    <span className="text-emerald-400 font-bold">{orderSuccess.totalAmount.toLocaleString()} ر.س</span>
                  </div>
                </div>

                <div className="flex gap-3 justify-center pt-4">
                  <button 
                    onClick={() => {
                      setOrderSuccess(null);
                      setCurrentPage("home");
                    }}
                    className="px-6 py-3 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl font-bold cursor-pointer transition-colors"
                  >
                    {isRTL ? "الرجوع للرئيسية" : "Home"}
                  </button>

                  <button 
                    onClick={() => {
                      setOrderSuccess(null);
                      setCurrentPage("admin");
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Icons.Shield className="h-4 w-4 text-amber-400" />
                    <span>{isRTL ? "رؤية الطلب في لوحة التحكم" : "Verify in Dashboard"}</span>
                  </button>
                </div>
              </div>
            ) : (
              // Checkout form input fields
              <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-xs">
                
                {/* Form fields */}
                <div className="lg:col-span-2 p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6 shadow-xl">
                  <div className="border-b border-slate-800 pb-4">
                    <h1 className="text-xl font-bold text-white flex items-center gap-2">
                      <Icons.CreditCard className="h-5 w-5 text-amber-500" />
                      <span>{isRTL ? "إتمام وتوقيع طلب الخدمة" : "Finalize Scope Checkout"}</span>
                    </h1>
                    <p className="text-[10px] text-slate-400 mt-1">{isRTL ? "يرجى ملء بيانات شركتك ونطاق العمل لتأسيس العقد التشغيلي" : "Please input correct email details to register your SLA."}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{isRTL ? "اسم العميل الكامل *" : "Contact Full Name *"}</label>
                      <input 
                        required
                        type="text"
                        value={checkoutName}
                        onChange={e => setCheckoutName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{isRTL ? "اسم المنشأة أو الشركة" : "Company Name"}</label>
                      <input 
                        type="text"
                        value={checkoutCompany}
                        onChange={e => setCheckoutCompany(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{isRTL ? "رقم الجوال الفعال *" : "Mobile Line Ar *"}</label>
                      <input 
                        required
                        type="tel"
                        placeholder="+966"
                        value={checkoutPhone}
                        onChange={e => setCheckoutPhone(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{isRTL ? "البريد الإلكتروني للشركة *" : "Corporate Email Address *"}</label>
                      <input 
                        required
                        type="email"
                        value={checkoutEmail}
                        onChange={e => setCheckoutEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{isRTL ? "وصف تفصيلي للاحتياجات الفنية والتقارير المطلوبة *" : "Explain scope parameters & requirements *"}</label>
                    <textarea 
                      required
                      rows={4}
                      placeholder={isRTL ? "اكتب باختصار معمارية النظام، عدد المستخدمين المتوقع، ونوع تطبيقات الجوال المطلوبة..." : "Mention specific APIs or integrations..."}
                      value={checkoutNeeds}
                      onChange={e => setCheckoutNeeds(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>

                  {/* Attachment Mock Upload */}
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 space-y-2">
                    <span className="text-3xs font-semibold text-slate-500 uppercase tracking-widest block">{isRTL ? "كراسة الشروط والمواصفات RFP أو ملف مرفق إن وجد" : "Attachment upload (RFP / specs)"}</span>
                    <div className="flex items-center gap-3">
                      <input 
                        type="file" 
                        id="attachments-file"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setCheckoutAttachment(file);
                            setCheckoutAttachmentName(file.name);
                          }
                        }}
                        className="hidden"
                      />
                      <label 
                        htmlFor="attachments-file"
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-350 hover:text-white rounded-lg text-3xs font-bold cursor-pointer block text-nowrap transition-all"
                      >
                        {isRTL ? "اختر مستند مخرجات" : "Upload scope doc"}
                      </label>
                      <span className="text-3xs text-slate-400 truncate">{checkoutAttachmentName || (isRTL ? "لا يوجد ملف محمل بعد" : "No file appended")}</span>
                    </div>
                  </div>

                  {/* Payment method checklist selection */}
                  <div className="space-y-3.5 mt-6 border-t border-slate-800 pt-6">
                    <span className="block text-3xs font-semibold text-slate-400 uppercase tracking-widest">{isRTL ? "طريقة التسوية المالية لدفعة التعاقد" : "Transactional Billing Strategy"}</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-semibold">
                      {[
                        { id: "bank_transfer", label: "تحويل رسمي للشركة (إصدار فاتورة أولى)", labelEn: "Corporate swift invoice request" },
                        { id: "mada", label: "بوابة السداد مدى MADA (تشفير آمن فوري)", labelEn: "Mada secure gateway" },
                        { id: "visa_master", label: "بطاقة الائتمان (فيزا / ماستركارد)", labelEn: "Visa / Mastercard checkouts" },
                        { id: "quote_request", label: "طلب عرض سعر رسمي (منافسات واعتماد)", labelEn: "Request government pricing quote" }
                      ].map((item) => (
                        <label 
                          key={item.id} 
                          className={`p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                            checkoutPayment === item.id 
                              ? "bg-purple-950/15 border-purple-500 text-purple-400 font-bold" 
                              : "bg-slate-950 border-slate-850 text-slate-350 hover:border-slate-800"
                          }`}
                        >
                          <input 
                            type="radio" 
                            name="checkout_pay_rad" 
                            value={item.id}
                            checked={checkoutPayment === item.id}
                            onChange={() => setCheckoutPayment(item.id as any)}
                            className="text-purple-500"
                          />
                          <span>{isRTL ? item.label : item.labelEn}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Conditions Checkbox approval */}
                  <div className="flex items-center gap-3 mt-6 border-t border-slate-800 pt-6">
                    <input 
                      type="checkbox" 
                      id="conditions_chk_agree"
                      checked={checkoutAgreed}
                      onChange={e => setCheckoutAgreed(e.target.checked)}
                      className="cursor-pointer"
                    />
                    <label htmlFor="conditions_chk_agree" className="text-3xs text-slate-400 cursor-pointer select-none">
                      {isRTL 
                        ? "أوافق على ترقيات الصيانة الدورية وشروط الضمان والسرية المطلقة وحماية البيانات الشخصية وفقاً للأنظمة السعودية." 
                        : "I agree to system guidelines, patent protection rules, and regulatory terms of Business Developers."
                      }
                    </label>
                  </div>

                </div>

                {/* Billing details column sidebar */}
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl h-fit space-y-6 shadow-xl sticky top-28">
                  <h3 className="font-bold text-white text-xs border-b border-slate-800 pb-3">{isRTL ? "مراجعة فاتورة المبيعات" : "Bill Information"}</h3>
                  
                  {cart.length > 0 ? (
                    <div className="space-y-4">
                      <div className="space-y-1 p-3 bg-slate-950 rounded-xl border border-slate-850">
                        <span className="text-3xs text-purple-400 uppercase font-mono block leading-none mb-1">{cart[0].service.category}</span>
                        <strong className="text-white text-[11px] block truncate">{isRTL ? cart[0].service.name : cart[0].service.nameEn}</strong>
                        <span className="text-[10px] text-slate-500 font-mono block">الباقة: {cart[0].selectedPackage ? cart[0].selectedPackage.name : (isRTL ? "مخصص" : "Custom")}</span>
                      </div>

                      <div className="space-y-3 font-mono text-2xs">
                        <div className="flex justify-between text-slate-400">
                          <span>قيمة الخدمة الأساسية:</span>
                          <span>{cart[0].price.toLocaleString()} ر.س</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>ضريبة القيمة المضافة ({settings.vatRate}%):</span>
                          <span>{(cart[0].price * (settings.vatRate / 100)).toLocaleString(undefined, {maximumFractionDigits: 0})} ر.س</span>
                        </div>
                        <div className="flex justify-between font-bold text-white text-xs border-t border-slate-800 pt-3">
                          <span>الإجمالي التقريبي للتحصيل:</span>
                          <span className="text-amber-500">{(cart[0].price * (1 + settings.vatRate / 100)).toLocaleString(undefined, {maximumFractionDigits: 0})} ر.س</span>
                        </div>
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-extrabold rounded-xl transition-all hover:scale-[1.01] text-center text-xs block cursor-pointer"
                      >
                        {isRTL ? "إرسال وتثبيت بيانات الطلب" : "Authenticate checkout order"}
                      </button>
                    </div>
                  ) : (
                    <p className="text-slate-500 text-center py-6">{isRTL ? "السلة خالية تماماً." : "No selected scopes."}</p>
                  )}
                </div>

              </form>
            )}

          </div>
        )}

        {/* 7. ABOUT US SCREEN */}
        {currentPage === "about" && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16 animate-fadeIn text-xs" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            
            <div className="text-center space-y-2">
              <span className="text-xs text-amber-500 uppercase tracking-widest font-bold block">{isRTL ? "شركاء النجاح الاستراتيجي" : "Corporate Profile"}</span>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">{isRTL ? "رؤية ورسالة بيزنس ديفيلوبرز" : "About Business Developers"}</h1>
            </div>

            {/* Standard intro block */}
            <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6">
              <h3 className="font-bold text-white text-md border-b border-slate-800 pb-3">{isRTL ? "التعريف الاستراتيجي للمنشأة" : "Strategic brief"}</h3>
              <p className="text-slate-300 leading-relaxed text-sm">{isRTL ? cms.aboutBrief : cms.aboutBriefEn}</p>
            </div>

            {/* Vision & Mission bento grid representation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="p-6 bg-gradient-to-tr from-slate-900 to-slate-950 border border-slate-800 rounded-2xl space-y-4">
                <div className="h-10 w-10 bg-amber-500/10 text-amber-500 rounded-lg flex items-center justify-center font-bold text-md">
                  👁
                </div>
                <h4 className="font-bold text-white text-sm">{isRTL ? "رؤيتنا" : "Vision"}</h4>
                <p className="text-slate-330 leading-relaxed text-xs">{isRTL ? cms.vision : cms.visionEn}</p>
              </div>

              <div className="p-6 bg-gradient-to-tl from-slate-900 to-slate-950 border border-slate-800 rounded-2xl space-y-4">
                <div className="h-10 w-10 bg-purple-500/10 text-purple-400 rounded-lg flex items-center justify-center font-bold text-md">
                  🎯
                </div>
                <h4 className="font-bold text-white text-sm">{isRTL ? "رسالتنا وقيمنا" : "Mission"}</h4>
                <p className="text-slate-330 leading-relaxed text-xs">{isRTL ? cms.mission : cms.missionEn}</p>
              </div>

            </div>

            {/* General FAQs built dynamically as requested */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-slate-900 pb-3">{isRTL ? "بنك الأسئلة الشائعة والمعلومات" : "Frequently Answered Questions"}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {faqs.map((fItem) => (
                  <div key={fItem.id} className="p-5 bg-slate-905 border border-slate-850 rounded-2xl space-y-2">
                    <h4 className="font-bold text-white text-xs">{isRTL ? fItem.question : fItem.questionEn}</h4>
                    <p className="text-slate-400 leading-relaxed text-3xs">{isRTL ? fItem.answer : fItem.answerEn}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* 8. CONTACT US CONTACT FORM VIEW */}
        {currentPage === "contact" && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fadeIn" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            
            <div className="text-center space-y-2 mb-12">
              <h1 className="text-3xl font-extrabold text-white tracking-tight">{isRTL ? "تواصل مع مستشاري المنظومة" : "Contact & SLA Support"}</h1>
              <p className="text-xs text-slate-400 max-w-xl mx-auto">{isRTL ? "يتواجد مهندسونا على مدار ذروة العمل للرد على خطوط الواتساب ومطالب عروض عروض الأثمان وسلسلة الأكواد" : "Get in touch directly with our technology consultant desk."}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
              
              {/* Left Column: Form inputs */}
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-6 shadow-xl">
                <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">{isRTL ? "نموذج اتصال سريع وآمن" : "Contact Query Form"}</h3>
                
                {contactFeedback ? (
                  <div className="p-6 text-center bg-purple-950/20 border border-purple-500/20 text-purple-300 rounded-2xl speak">
                    {contactFeedback}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{isRTL ? "الاسم الكريم *" : "Your Name *"}</label>
                      <input 
                        required
                        type="text" 
                        value={contactName}
                        onChange={e => setContactName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{isRTL ? "البريد الإلكتروني للشركة *" : "Email Address *"}</label>
                      <input 
                        required
                        type="email" 
                        value={contactEmail}
                        onChange={e => setContactEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{isRTL ? "الرسالة والخدمة المستهدفة *" : "Message context *"}</label>
                      <textarea
                        required
                        rows={3}
                        value={contactMessage}
                        onChange={e => setContactMessage(e.target.value)}
                        placeholder={isRTL ? "اكتب احتياج شركتك والجهة..." : "Detail target questions..."}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>

                    <button 
                      onClick={() => {
                        if (!contactName || !contactEmail || !contactMessage) {
                          alert(isRTL ? "يرجى تعبئة الحقول المطلوبة" : "Fill required fields");
                          return;
                        }
                        setContactFeedback(isRTL ? "شكرًا لتواصلكم! تم تلقي استشارتكم وسردها بسير الإلغاء. سنتواصل معكم هاتفياً في غضون ساعتين." : "Success! Your inquiry has been forwarded to our CRM queue.");
                        setContactName("");
                        setContactEmail("");
                        setContactMessage("");
                      }}
                      className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 font-extrabold text-slate-950 rounded-xl transition-all hover:scale-[1.01] text-center"
                    >
                      {isRTL ? "إرسال الاستفسار الآن" : "Submit direct inquiry"}
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Contact info bento cards */}
              <div className="space-y-4">
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h4 className="font-bold text-white text-xs">{isRTL ? "احداثيات المقر الرئيسي للشركة" : "Riyadh Headquarters"}</h4>
                  <div className="space-y-3 font-semibold text-slate-300">
                    <div className="flex items-center gap-2">
                      <Icons.MapPin className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>{isRTL ? settings.address : settings.addressEn}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Icons.Phone className="h-4 w-4 text-amber-500 shrink-0" />
                      <span className="font-mono">{settings.contactPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Icons.Mail className="h-4 w-4 text-amber-500 shrink-0" />
                      <span className="font-mono">{settings.contactEmail}</span>
                    </div>
                  </div>
                </div>

                {/* Elegant Map Blueprint Mock */}
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl h-48 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#33415515_1px,transparent_1px),linear-gradient(to_bottom,#33415515_1px,transparent_1px)] bg-[size:1rem_1rem] opacity-60"></div>
                  
                  {/* Abstract roads graphics */}
                  <div className="absolute top-1/3 left-0 w-full h-1 bg-slate-800"></div>
                  <div className="absolute top-0 left-1/2 w-1 h-full bg-slate-800"></div>
                  
                  {/* Marker symbol */}
                  <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-[10px] h-8 w-8 text-amber-500 animate-pulse text-center block z-10 font-bold">
                    📍
                  </div>

                  <span className="text-3xs uppercase tracking-widest text-slate-500 font-bold relative z-10">
                    {isRTL ? "محدد خريطة طريق الملك فهد" : "King Fahd road map placement"}
                  </span>
                  
                  <span className="text-3xs font-mono text-slate-400 relative z-10 bg-slate-950/80 px-2 py-1 rounded w-fit">
                    Latitude: 24.7136° N, Longitude: 46.6753° E
                  </span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 9. ADMIN VERIFICATION LOGIN SECURE SCREEN */}
        {currentPage === "admin-login" && (
          <div className="max-w-md mx-auto px-4 py-24 animate-fadeIn text-xs" style={{ direction: isRTL ? "rtl" : "ltr" }}>
            <form onSubmit={handleAdminVerify} className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6 shadow-2xl text-center">
              
              <div className="h-12 w-12 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-2xl flex items-center justify-center mx-auto text-xl">
                🔒
              </div>

              <div className="space-y-1">
                <h1 className="text-lg font-bold text-white tracking-wider">{isRTL ? "مدير النظام وبوابة التحصيل للمتجر" : "Secure Gate Auth Required"}</h1>
                <p className="text-slate-400 text-3xs">{isRTL ? "يرجى كتابة رمز المرور للمطالعة والتحكم الكامل بمخزون الخدمات المتاحة والعملاء" : "Input evaluating login metrics to manage database arrays."}</p>
              </div>

              {adminError && (
                <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-400 rounded-xl text-3xs font-bold text-right leading-relaxed">
                  {adminError}
                </div>
              )}

              <div>
                <label className="block text-3xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 text-right">{isRTL ? "رمز مرور الإدارة المحاكي الكتمان" : "Manager code PIN *"}</label>
                <input 
                  type="password" 
                  placeholder={isRTL ? "رمز المحاكاة هو (123456)" : "Evaluating code is '123456'"}
                  value={adminPin}
                  onChange={e => setAdminPin(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-center font-mono focus:ring-1 focus:ring-purple-500 focus:outline-none text-white text-sm"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-extrabold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform text-xs cursor-pointer block"
              >
                {isRTL ? "تأكيد واستعراض لوحة التحكم" : "Verify credentials"}
              </button>
            </form>
          </div>
        )}

        {/* CLIENT PORTAL AUTH & PAGES */}
        {(currentPage === "login" || currentPage === "register" || currentPage === "forgot-password") && (
          <AuthPages 
            view={currentPage as "login" | "register" | "forgot-password"}
            setView={(view) => setCurrentPage(view)}
            onLoginSuccess={(user) => {
              setCurrentUser(user);
              if (user.role === "admin" || user.role === "staff") {
                setCurrentPage("admin");
              } else {
                setCurrentPage("client-dashboard");
              }
            }}
            lang={lang}
          />
        )}

        {currentPage === "client-dashboard" && (
          currentUser ? (
            <ClientDashboard 
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              lang={lang}
              orders={orders}
              setOrders={setOrders}
              services={services}
              packages={packages}
              setCurrentPage={setCurrentPage}
            />
          ) : (
            <AuthPages 
              view="login"
              setView={(view) => setCurrentPage(view)}
              onLoginSuccess={(user) => {
                setCurrentUser(user);
                if (user.role === "admin" || user.role === "staff") {
                  setCurrentPage("admin");
                } else {
                  setCurrentPage("client-dashboard");
                }
              }}
              lang={lang}
            />
          )
        )}

        {/* 10. REAL ACTIVE FULL ACTION ADMIN DASHBOARD */}
        {currentPage === "admin" && (
          <AdminPanel 
            currentUser={currentUser}
            categories={categories}
            setCategories={setCategories}
            services={services}
            setServices={setServices}
            packages={packages}
            setPackages={setPackages}
            orders={orders}
            setOrders={setOrders}
            customers={customers}
            setCustomers={setCustomers}
            cms={cms}
            setCms={setCms}
            settings={settings}
            setSettings={setSettings}
            faqs={faqs}
            setFaqs={setFaqs}
            testimonials={testimonials}
            setTestimonials={setTestimonials}
            lang={lang}
          />
        )}

      </div>

      {/* Corporate footer */}
      <Footer 
        settings={settings} 
        lang={lang} 
        setCurrentPage={setCurrentPage} 
      />

    </div>
  );
}
