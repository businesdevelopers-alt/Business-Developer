import React from "react";
import { ShoppingCart, Shield, ArrowLeft, Menu, X, Landmark, Globe, User } from "lucide-react";
import { AppSettings, PortalUser } from "../types";

interface HeaderProps {
  settings: AppSettings;
  lang: "ar" | "en";
  setLang: (lang: "ar" | "en") => void;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  cartCount: number;
  currentUser?: PortalUser | null;
}

export default function Header({
  settings,
  lang,
  setLang,
  currentPage,
  setCurrentPage,
  cartCount,
  currentUser
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: "home", label: "الرئيسية", labelEn: "Home" },
    { id: "services", label: "الخدمات المتاحة", labelEn: "Services" },
    { id: "packages", label: "الباقات الفاخرة", labelEn: "Premium Packages" },
    { id: "about", label: "من نحن", labelEn: "About" },
    { id: "contact", label: "تواصل معنا", labelEn: "Contact" }
  ];

  const handleNav = (id: string) => {
    setCurrentPage(id);
    setMobileMenuOpen(false);
  };

  const isRTL = lang === "ar";

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 text-slate-800 shadow-sm transition-all shadow-slate-100/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <button 
              id="logo-btn"
              onClick={() => setCurrentPage("home")} 
              className="flex items-center gap-2 text-right group focus:outline-none"
            >
              <div className="h-11 w-11 rounded-xl bg-indigo-650 flex items-center justify-center shadow-lg shadow-indigo-600/15 group-hover:scale-105 transition-all text-white">
                <Landmark className="h-5 w-5" />
              </div>
              <div className="hidden sm:block">
                <div className="text-lg font-bold tracking-tight text-slate-900 group-hover:text-indigo-650 transition-colors">
                  {lang === "ar" ? "مطورو الأعمال" : "Business Developers"}
                </div>
                <div className="text-[10px] text-indigo-655 font-semibold tracking-wider leading-none">
                  {lang === "ar" ? "للخدمات الرقمية والحلول الاستشارية" : "LUXURY TECH & ADVISORY"}
                </div>
              </div>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1 lg:space-x-2 items-center" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            {navItems.map((item) => {
              const active = currentPage === item.id || (item.id === "services" && currentPage === "details");
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => handleNav(item.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    active 
                      ? "text-indigo-600 bg-indigo-50 font-bold border-b-2 border-indigo-600" 
                      : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
                  }`}
                >
                  {isRTL ? item.label : item.labelEn}
                </button>
              );
            })}
          </nav>

          {/* Actions Block */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Lang Toggle */}
            <button
              id="lang-toggle-btn"
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="p-2 text-slate-600 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-1.5 text-xs font-semibold font-mono border border-slate-200"
              title={lang === "ar" ? "English" : "العربية"}
            >
              <Globe className="h-4 w-4 text-indigo-600" />
              <span>{lang === "ar" ? "EN" : "AR"}</span>
            </button>

            {/* Cart Button */}
            <button
              id="cart-nav-btn"
              onClick={() => setCurrentPage("cart")}
              className={`p-2.5 rounded-lg border transition-all relative ${
                currentPage === "cart" 
                  ? "bg-indigo-50 text-indigo-600 border-indigo-200" 
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-indigo-600 border-slate-200"
              }`}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-650 text-white font-bold text-xs rounded-full h-5 w-5 flex items-center justify-center font-mono animate-bounce shadow-md">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Client Portal Trigger Button */}
            <button
              id="client-portal-header-btn"
              onClick={() => setCurrentPage(currentUser ? "client-dashboard" : "login")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border transition-all text-xs font-semibold cursor-pointer ${
                currentPage === "client-dashboard" || currentPage === "login" || currentPage === "register"
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : "bg-indigo-600 border-indigo-600 hover:bg-indigo-700 text-white"
              }`}
            >
              <User className="h-4 w-4" />
              <span>
                {currentUser 
                  ? (lang === "ar" ? `لوحة العميل: ${currentUser.fullName.split(" ")[0]}` : `Portal: ${currentUser.fullName.split(" ")[0]}`)
                  : (lang === "ar" ? "بوابة العميل (دخول)" : "Client Portal")
                }
              </span>
            </button>

            {/* Admin Portal Gateway Trigger */}
            <button
              id="admin-gateway-btn"
              onClick={() => setCurrentPage(currentPage.startsWith("admin") ? "home" : "admin-login")}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg border transition-all text-xs font-medium cursor-pointer ${
                currentPage.startsWith("admin")
                  ? "bg-purple-50 text-purple-650 border-purple-200"
                  : "bg-white border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-650"
              }`}
            >
              <Shield className="h-4 w-4 text-indigo-650" />
              <span>{currentPage.startsWith("admin") ? (lang === "ar" ? "واجهة العميل" : "Client Store") : (lang === "ar" ? "لوحة التحكم" : "Admin Panel")}</span>
            </button>

            {/* Mobile menu button */}
            <button
              id="mobile-menu-trigger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200/80 px-4 pt-2 pb-4 space-y-1 block animate-fadeIn" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              id={`mobile-nav-${item.id}`}
              onClick={() => handleNav(item.id)}
              className={`w-full text-right px-4 py-3 rounded-lg text-base font-semibold block ${
                currentPage === item.id 
                  ? "text-indigo-600 bg-indigo-50 font-bold" 
                  : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
              }`}
            >
              {isRTL ? item.label : item.labelEn}
            </button>
          ))}
          <button
            id="mobile-nav-admin"
            onClick={() => handleNav(currentPage.startsWith("admin") ? "home" : "admin-login")}
            className="w-full text-right px-4 py-3 rounded-lg text-base font-semibold text-purple-650 bg-purple-50 flex items-center gap-2 border border-purple-250"
          >
            <Shield className="h-5 w-5 text-indigo-600" />
            <span>{currentPage.startsWith("admin") ? (lang === "ar" ? "الصفحة الرئيسية للمتجر" : "Client Store") : (lang === "ar" ? "لوحة التحكم (الإدارة)" : "Admin Control Panel")}</span>
          </button>
        </div>
      )}
    </header>
  );
}
