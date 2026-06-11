import React, { useState } from "react";
import { Lock, Mail, User, Building, Phone, Key, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";
import { PortalUser, ClientType } from "../../types";
import { getFromDB, saveToDB } from "../../data/defaultData";
import { DEFAULT_USERS } from "../../data/portalData";

interface AuthPagesProps {
  view: "login" | "register" | "forgot-password";
  setView: (view: "login" | "register" | "forgot-password") => void;
  onLoginSuccess: (user: PortalUser) => void;
  lang: "ar" | "en";
}

export default function AuthPages({ view, setView, onLoginSuccess, lang }: AuthPagesProps) {
  const isRTL = lang === "ar";
  
  // States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  
  // Register States
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [clientType, setClientType] = useState<ClientType>("corporate");
  const [agreeTerms, setAgreeTerms] = useState(false);
  
  // Alert Status
  const [err, setErr] = useState<string | null>(null);
  const [suc, setSuc] = useState<string | null>(null);

  const getRegisteredUsers = (): PortalUser[] => {
    return getFromDB<PortalUser[]>("bd_users", DEFAULT_USERS);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSuc(null);
    
    if (!email || !password) {
      setErr(isRTL ? "يرجى ملء جميع الحقول المطلوبة." : "Please fill in all slots.");
      return;
    }

    const users = getRegisteredUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    
    if (!found) {
      setErr(isRTL ? "البريد الإلكتروني المدخل غير مسجل لدينا." : "Email is not recognized.");
      return;
    }
    
    if (found.password !== password) {
      setErr(isRTL ? "كلمة المرور غير صحيحة." : "Invalid password.");
      return;
    }

    setSuc(isRTL ? "مرحباً بك! تم تسجيل الدخول بنجاح." : "Welcome back! Login successful.");
    setTimeout(() => {
      onLoginSuccess(found);
    }, 1000);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSuc(null);

    if (!fullName || !phone || !email || !password || !confirmPassword) {
      setErr(isRTL ? "تنبيه: جميع الحقول ذات النجمة (*) مطلوبة للتسجيل." : "Please fill all required slots.");
      return;
    }

    if (password !== confirmPassword) {
      setErr(isRTL ? "عذراً: كلمات المرور غير متطابقة." : "Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setErr(isRTL ? "يجب الموافقة على الشروط والأحكام وسياسة الخصوصية للمتابعة." : "You must accept critical terms & privacy policies.");
      return;
    }

    const users = getRegisteredUsers();
    const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase().trim());
    
    if (emailExists) {
      setErr(isRTL ? "هذا البريد الإلكتروني مسجل لحساب عمل آخر بالفعل." : "This email has been registered.");
      return;
    }

    // Register user
    const newUser: PortalUser = {
      id: `user_${Date.now()}`,
      fullName,
      companyName: companyName || undefined,
      phone,
      email: email.trim(),
      password,
      clientType,
      role: "client",
      createdAt: new Date().toISOString()
    };

    const updated = [...users, newUser];
    saveToDB("bd_users", updated);

    setSuc(isRTL ? "تم إنشاء الحساب بنجاح! ننتقل الآن لتسجيل دخولك." : "Account provisioned! Redirecting...");
    setTimeout(() => {
      onLoginSuccess(newUser);
    }, 1200);
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSuc(null);

    if (!email) {
      setErr(isRTL ? "يرجى كتابة البريد الإلكتروني الخاص بحسابك أولاً." : "Please supply registration address.");
      return;
    }

    const users = getRegisteredUsers();
    const found = users.some(u => u.email.toLowerCase() === email.toLowerCase().trim());

    if (!found) {
      setErr(isRTL ? "البريد الإلكتروني المكتوب لا ينتمي لأي حساب مسجل لدينا." : "Unregistered email.");
      return;
    }

    setSuc(isRTL 
      ? `تم إرسال رابط استعادة كلمة المرور إلى ${email} بنجاح. يرجى مراجعة بريدك الإلكتروني.` 
      : `Instructions sent to ${email} successfully. See inbox.`
    );
    setEmail("");
  };

  return (
    <div className="w-full min-h-[85vh] flex items-center justify-center p-4 sm:p-6 lg:p-8 selection:bg-indigo-200" style={{ direction: isRTL ? "rtl" : "ltr" }}>
      <div className="w-full max-w-xl bg-white text-slate-800 rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-2xl shadow-slate-100/50 space-y-8 animate-fadeIn">
        
        {/* Title & Headline branding */}
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/10 mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {view === "login" && (isRTL ? "تسجيل دخول العميل" : "Client Portal Access")}
            {view === "register" && (isRTL ? "إنشاء حساب عميل جديد" : "Register Developer Profile")}
            {view === "forgot-password" && (isRTL ? "استعادة كلمة المرور" : "Reset Portal Credentials")}
          </h1>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {view === "login" && (isRTL ? "مرحباً بك في بوابتك الاستشارية الفاخرة المعتمدة لمتابعة وإدارة أعمالك رقمياً." : "Enter corporate credentials to access your system updates.")}
            {view === "register" && (isRTL ? "انضم الآن إلى نخبة عملاء مطوري الأعمال لطلب الخدمات وتتبع مخرجاتك بكل سلاسة وسرية." : "Enlist into modern enterprise dashboards.")}
            {view === "forgot-password" && (isRTL ? "اكتب بريدك لإرسال إرشادات تأكيد استرجاع الحساب الآمن." : "Provide authenticated address info.")}
          </p>
        </div>

        {/* Action Error/Success Alert Banners */}
        {err && (
          <div id="auth-err-banner" className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-2xl text-right leading-relaxed flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse shrink-0"></span>
            <span>{err}</span>
          </div>
        )}
        {suc && (
          <div id="auth-suc-banner" className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-2xl text-right leading-relaxed flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span>{suc}</span>
          </div>
        )}

        {/* 1. LOGIN SCREEN */}
        {view === "login" && (
          <form onSubmit={handleLogin} className="space-y-5 text-slate-700">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">{isRTL ? "البريد الإلكتروني *" : "Email corporate address *"}</label>
              <div className="relative">
                <input 
                  required
                  id="login-email-input"
                  type="email" 
                  placeholder="name@company.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                />
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">{isRTL ? "كلمة المرور *" : "Portal passcode *"}</label>
              <div className="relative">
                <input 
                  required
                  id="login-password-input"
                  type="password" 
                  placeholder={isRTL ? "كلمة المرور الحاصة بك" : "Enter passcode"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                />
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="flex justify-between items-center text-xs font-semibold">
              <label className="flex items-center gap-2 text-slate-500 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="rounded text-indigo-600 cursor-pointer"
                />
                <span>{isRTL ? "تذكرني في هذا الجهاز" : "Remember login"}</span>
              </label>
              <button 
                type="button" 
                onClick={() => setView("forgot-password")}
                className="text-indigo-650 hover:underline cursor-pointer"
              >
                {isRTL ? "نسيت كلمة المرور؟" : "Forgot PIN?"}
              </button>
            </div>

            <button 
              type="submit"
              id="submit-login-btn"
              className="w-full py-4.5 bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-[0.99] hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>{isRTL ? "تسجيل الدخول الآمن" : "Secure Log In"}</span>
            </button>

            {/* Google Sign in mockup */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
              <span className="relative bg-white px-3.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">{isRTL ? "أو الدخول عبر الأنظمة الخارجية" : "Or alternate entrance"}</span>
            </div>

            <button 
              type="button"
              onClick={() => alert(isRTL ? "ميزة الدخول بحساب Google ستتوفر بعد ربط خوادم الإنتاج والـ Client ID لاحقاً." : "Google login provider will be configured after OAuth credentials bind.")}
              className="w-full py-3.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.48 14.98 1 12 1 7.35 1 3.37 3.63 1.39 7.48l3.87 3C6.18 7.43 8.89 5.04 12 5.04z"/><path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.33H12v4.42h6.45c-.28 1.48-1.11 2.73-2.35 3.57l3.65 2.83c2.13-1.97 3.39-4.87 3.39-8.49z"/><path fill="#FBBC05" d="M5.26 14.52a7.12 7.12 0 0 1 0-4.04l-3.87-3a11.96 11.96 0 0 0 0 10.04l3.87-3z"/><path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.65-2.83c-1.01.68-2.31 1.08-3.9 1.08-3.11 0-5.82-2.39-6.74-5.44l-3.87 3C3.37 20.37 7.35 23 12 23z"/></svg>
              <span>{isRTL ? "الدخول السريع عبر Google" : "Continue with Google"}</span>
            </button>

            <div className="text-center text-xs font-semibold text-slate-500 pt-4 border-t border-slate-100">
              <span>{isRTL ? "ليس لديك حساب عميل معنا؟" : "Don't have registered status yet?"} </span>
              <button 
                type="button" 
                onClick={() => setView("register")}
                className="text-indigo-650 font-bold hover:underline cursor-pointer"
              >
                {isRTL ? "إنشاء حساب الآن" : "Sign Up profile"}
              </button>
            </div>
          </form>
        )}

        {/* 2. REGISTER SCREEN */}
        {view === "register" && (
          <form onSubmit={handleRegister} className="space-y-4 text-slate-700">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "الاسم الكامل للعميل *" : "Client Full Name *"}</label>
                <div className="relative">
                  <input 
                    required
                    type="text" 
                    placeholder={isRTL ? "مثال: عبد الرحمن الراجحي" : "Full Name"}
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                  />
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "جهة العمل أو اسم الشركة" : "Company / Organisation name"}</label>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder={isRTL ? "مثال: مجموعة الراجحي للبرمجيات" : "Corporate profile"}
                    value={companyName}
                    onChange={e => setCompanyName(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                  />
                  <Building className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "رقم الجوال الفعال *" : "Phone Mobile Number *"}</label>
                <div className="relative">
                  <input 
                    required
                    type="tel" 
                    placeholder="+9665xxxxxxxx"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                  />
                  <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "نوع العميل والمشروع *" : "Portal Client Type *"}</label>
                <select 
                  value={clientType}
                  onChange={e => setClientType(e.target.value as ClientType)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer"
                >
                  <option value="corporate">{isRTL ? "شركة أو منشأة تجارية" : "Corporate / Company"}</option>
                  <option value="individual">{isRTL ? "فرد / رائد أعمال" : "Freelancer / Individual"}</option>
                  <option value="government">{isRTL ? "جهة حكومية / شبه حكومية" : "Government Sector"}</option>
                  <option value="non_profit">{isRTL ? "جمعية أو منظمة غير ربحية" : "Non-Profit organization"}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">{isRTL ? "البريد الإلكتروني للشركة *" : "Email Address *"}</label>
              <div className="relative">
                <input 
                  required
                  type="email" 
                  placeholder="domain@firm.com.sa"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                />
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "كلمة المرور *" : "Define password *"}</label>
                <div className="relative">
                  <input 
                    required
                    type="password" 
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{isRTL ? "تأكيد كلمة المرور *" : "Confirm password *"}</label>
                <div className="relative">
                  <input 
                    required
                    type="password" 
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                  />
                  <Key className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 mt-4 select-none">
              <input 
                required
                type="checkbox" 
                id="agree_terms_portal"
                checked={agreeTerms}
                onChange={e => setAgreeTerms(e.target.checked)}
                className="mt-1 cursor-pointer"
              />
              <label htmlFor="agree_terms_portal" className="text-[10px] text-slate-500 font-semibold cursor-pointer max-w-md leading-relaxed">
                {isRTL 
                  ? "أوافق بالكامل على شروط الخدمة، والضمانات الفنية، والملكية الفكرية لمطوري الأعمال، وسياسة الطابع السري وحماية الخصوصية للمستندات المرفقة." 
                  : "I understand & acknowledge privacy policies and operational guidelines."}
              </label>
            </div>

            <button 
              type="submit"
              id="submit-register-btn"
              className="w-full py-4.5 bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-lg shadow-indigo-600/10 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>{isRTL ? "تسجيل الحساب والولوج السحابي" : "Initialize Admin Profile"}</span>
            </button>

            <div className="text-center text-xs font-semibold text-slate-500 pt-4 border-t border-slate-100">
              <span>{isRTL ? "لديك حساب مسجل بالفعل؟" : "Registered before?"} </span>
              <button 
                type="button" 
                onClick={() => setView("login")}
                className="text-indigo-650 font-bold hover:underline cursor-pointer"
              >
                {isRTL ? "سجل دخولك من هنا" : "Log In"}
              </button>
            </div>
          </form>
        )}

        {/* 3. FORGOT PASSWORD SCREEN */}
        {view === "forgot-password" && (
          <form onSubmit={handleForgotPassword} className="space-y-4 text-slate-700">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">{isRTL ? "البريد الإلكتروني للشركة *" : "Email corporate address *"}</label>
              <div className="relative">
                <input 
                  required
                  type="email" 
                  placeholder="name@company.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-600 pl-10"
                />
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-4.5 bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-lg shadow-indigo-600/10 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>{isRTL ? "إرسال رابط الاستعادة للبريد" : "Request Reset Instructions"}</span>
            </button>

            <button 
              type="button"
              onClick={() => setView("login")}
              className="w-full py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {isRTL ? <ArrowRight className="h-4 w-4 shrink-0" /> : <ArrowLeft className="h-4 w-4 shrink-0" />}
              <span>{isRTL ? "العودة لبوابة تسجيل الدخول" : "Back to login gate"}</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
