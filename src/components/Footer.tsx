import React from "react";
import { Mail, Phone, MapPin, Landmark, ExternalLink, ShieldCheck } from "lucide-react";
import { AppSettings } from "../types";

interface FooterProps {
  settings: AppSettings;
  lang: "ar" | "en";
  setCurrentPage: (page: string) => void;
}

export default function Footer({ settings, lang, setCurrentPage }: FooterProps) {
  const isRTL = lang === "ar";
  
  return (
    <footer className="bg-slate-850 text-slate-600 border-t border-slate-200/85" style={{ direction: isRTL ? "rtl" : "ltr" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 xl:gap-12">
          
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-indigo-650 flex items-center justify-center shadow text-white">
                <Landmark className="h-4 w-4" />
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-wide">
                {isRTL ? "Business Developers" : "Business Developers"}
              </span>
            </div>
            
            <p className="text-sm text-slate-600 leading-relaxed max-w-md">
              {isRTL 
                ? "شريكك التقني والاستشاري لتوفير حلول برمجية، أتمتة الأنظمة، تفعيل البوابات الحكومية والحلول السحابية، وصياغة مقترحات المناقصات باحترافية سعودية متميزة تواكب رؤية 2030."
                : "Your premier technical partner engineering elegant Software, customized CRM automations, regulatory setups, cloud servers, and competitive tender responses."
              }
            </p>

            <div className="flex gap-2.5 pt-2">
              <a href={settings.linkedin} target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 hover:text-indigo-600 transition-all border border-slate-200 shadow-sm">
                <span className="text-xs font-mono">LinkedIn</span>
              </a>
              <a href={settings.twitter} target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 hover:text-indigo-600 transition-all border border-slate-200 shadow-sm">
                <span className="text-xs font-mono">Twitter X</span>
              </a>
              <a href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 transition-all border border-emerald-200 shadow-sm">
                <span className="text-xs font-mono">WhatsApp SLA</span>
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-950">
              {isRTL ? "أقسام المنصة" : "Catalog Sections"}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button onClick={() => setCurrentPage("home")} className="hover:text-indigo-600 transition-colors text-right cursor-pointer">
                  {isRTL ? "الرئيسية" : "Home"}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("services")} className="hover:text-indigo-600 transition-colors text-right cursor-pointer">
                  {isRTL ? "الخدمات التقنية" : "Our Premium Services"}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("packages")} className="hover:text-indigo-600 transition-colors text-right cursor-pointer">
                  {isRTL ? "الباقات والأسعار" : "Bespoke Packages"}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("about")} className="hover:text-indigo-600 transition-colors text-right cursor-pointer">
                  {isRTL ? "رؤيتنا ومن نحن" : "Vision & Credibility"}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage("contact")} className="hover:text-indigo-600 transition-colors text-right cursor-pointer">
                  {isRTL ? "تواصل معنا" : "Contact & Support"}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-950">
              {isRTL ? "المعلومات الرسمية" : "Corporate Contacts"}
            </h3>
            <ul className="space-y-3 text-sm text-slate-650">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-5 w-5 text-indigo-550 shrink-0" />
                <span>{isRTL ? settings.address : settings.addressEn}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-indigo-550 shrink-0" />
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-indigo-600 transition-colors">{settings.contactEmail}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-indigo-550 shrink-0" />
                <span className="font-mono">{settings.contactPhone}</span>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <p className="text-slate-500">
              &copy; {new Date().getFullYear()} {isRTL ? "Business Developers. جميع الحقوق محفوظة." : "Business Developers. All Rights Reserved."}
            </p>
            <p className="mt-1 text-slate-400 text-[11px]">
              {isRTL 
                ? `الرقم الضريبي للمنشأة الافتراضية. ضريبة القيمة المضافة ${settings.vatRate}% مطبقة تلقائياً على الفواتير المعتمدة.`
                : `Official digital company prototype. Standard VAT equivalent of ${settings.vatRate}% added automatically.`
              }
            </p>
          </div>
          <div className="flex items-center gap-2.5 text-slate-650 bg-slate-900 border border-slate-200 p-2.5 rounded-lg shadow-sm">
            <ShieldCheck className="h-4 w-4 text-indigo-600 font-bold" />
            <span className="font-semibold text-slate-700">{isRTL ? "امتثال تام للفاتورة الضريبية ZATCA متوافق" : "ZATCA compliant digital e-invoicing proof"}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
