import { Service, Package, FAQ, Testimonial, Partner, CMSContent, AppSettings, Order, Customer, Category } from "../types";

export const DEFAULT_SERVICES: Service[] = [
  {
    id: "serv_web",
    name: "تطوير المواقع الإلكترونية الفاخرة",
    nameEn: "Premium Web Development",
    description: "بناء مواقع تعريفية وتفاعلية فائقة السرعة بتصاميم عصرية تعكس فخامة علامتك التجارية وتدعم محركات البحث.",
    descriptionEn: "Building high-performance, modern web portals and enterprise landing pages reflecting brand excellence.",
    details: "نحن نجمع بين جمالية التصميم وقوة الأداء. نستخدم أحدث التقنيات لتقديم مواقع فائقة الأمان والسرعة ومتوافقة مع جميع شاشات الجوال والأجهزة الذكية.",
    detailsEn: "We synthesize design elegance with core functional performance. Our websites are safe, lightning fast, and fluidly responsive across all devices.",
    icon: "Globe",
    priceFrom: 7500,
    deliveryDays: 15,
    category: "التطوير البرمجي",
    categoryEn: "Software Development",
    isActive: true,
    features: [
      "تصميم واجهات مستخدم مخصصة بالكامل (UI/UX)",
      "برمجة سريعة ومتوافقة مع الـ SEO",
      "دعم كامل للغتين العربية والإنجليزية",
      "لوحة تحكم ديناميكية لإدارة المحتوى بكل سهولة",
      "حماية SSL مجانية وتهيئة سحابية آمنة"
    ],
    featuresEn: [
      "Fully customized UI/UX design matching corporate identity",
      "SEO friendly and semantic code structure",
      "Multilingual support (Arabic / English)",
      "Dynamic Content Management System (CMS)",
      "Complementary SSL Certificate & secure cloud hosting structure"
    ],
    deliverables: [
      "كود برمجي نظيف ومرتب وموثق",
      "لوحة تحكم إدارة المحتوى مع دليل الاستخدام بالفيديو",
      "تصاميم Figma الأصلية للواجهات",
      "دعم فني وضمان مجاني لمدة 3 أشهر"
    ],
    deliverablesEn: [
      "Clean, fully documented production-ready source code",
      "CMS admin training video and guide document",
      "Figma design resources",
      "3 months complementary technical support & warranty"
    ],
    steps: [
      "دراسة الاحتياجات وجلسة تخطيط هندسي",
      "تصميم نماذج الواجهات السلكية والنهائية (Figma UI/UX)",
      "التطوير والبرمجة واختبار الجودة الشامل",
      "الإطلاق المبدئي والمراجعة مع العميل",
      "الرفع السحابي على الخوادم والتشغيل النهائي"
    ],
    stepsEn: [
      "Gathering specifications & workshop planning",
      "Figma interactive prototyping (UI/UX Design)",
      "Front-to-Back development & complete QA Testing",
      "Staging preview & client feedback adjustments",
      "Deployment to live servers & official handshake"
    ]
  },
  {
    id: "serv_mobile",
    name: "تطوير تطبيقات الجوال الاحترافية",
    nameEn: "Enterprise Mobile Applications",
    description: "تطبيقات هواتف ذكية لنظامي iOS و Android مميزة بأدائها السلس وتكاملها التام مع خوادمك وأنظمتك.",
    descriptionEn: "Highly native and cross-platform apps for iOS & Android built for speed, safety, and engagement.",
    details: "نقدم حلول تطبيقات متطورة تواكب رؤية المستخدم السعودي وتوفر تجربة تفاعلية رائعة وتدعم العمل بوجود إنترنت أو بدونه لتضمن استمرارية خدماتك.",
    detailsEn: "Design specialized portable software built around client needs. Multi-stage testing secures outstanding App Store and Play Store approval rates.",
    icon: "Smartphone",
    priceFrom: 18000,
    deliveryDays: 30,
    category: "التطوير البرمجي",
    categoryEn: "Software Development",
    isActive: true,
    features: [
      "تطوير بنظام Cross-Platform (React Native / Flutter)",
      "لوحة تحكم إدارية سحابية متقدمة جدًا",
      "ربط آمن مع بوابات الدفع (Stripe, HyperPay, Apple Pay)",
      "خدمة الإشعارات الفورية الذكية للعملاء",
      "تكامل تام مع خرائط جوجل وغيرها من الـ APIs"
    ],
    featuresEn: [
      "Optimized Cross-Platform frameworks (React Native/Flutter)",
      "Advanced robust web admin dashboard",
      "Payment gateway integrations (Apple Pay, Stripe, Saudi Mada)",
      "Smart push notifications triggers",
      "Third party services integrations & Google Maps API sync"
    ],
    deliverables: [
      "رفع التطبيق على المتجرين (Google Play & Apple App Store)",
      "رابط لوحة التحكم بمسؤولية كاملة",
      "كود المشروع مع حقوق ملكية فكرية مطلقة للعميل",
      "ضمان شامل لمدة 6 أشهر للأخطاء البرمجية"
    ],
    deliverablesEn: [
      "Official release on Google Play & iOS App Store",
      "Live web admin portal with API secrets transfers",
      "Source repository with absolute patent ownership",
      "6 months bug-free warranty and technical backup"
    ],
    steps: [
      "ورشة تصميم رحلة المستخدم وحالات الاستخدام",
      "المخطط الهندسي وقاعدة البيانات والهندسة السحابية",
      "تصميم واجهات التطبيق الفاخرة",
      "البرمجة والاختبار التجريبي المغلق TestFlight",
      "نشر التطبيقات وتدريب موظفي المنشأة"
    ],
    stepsEn: [
      "User scenarios workshop and scope formulation",
      "Cloud architecture and relational database schema design",
      "UI wireframing & high-fidelity mockup styling",
      "Core coding & closed-beta distribution (TestFlight & Android Alpha)",
      "Live publication & administrator dashboard walkthrough"
    ]
  },
  {
    id: "serv_saas",
    name: "تطوير أنظمة SaaS السحابية",
    nameEn: "Custom SaaS Product Engineering",
    description: "بناء برمجيات تقدم كخدمة (SaaS) للمؤسسات والشركات، قابلة للتوسع اللانهائي بنمذجة اشتراكات ذكية.",
    descriptionEn: "Engineered scalable Software-as-a-Service architecture with complete subscription billing models.",
    details: "نساعدك في تحويل فكرتك التجارية الاستثمارية إلى منتج رقمي متكامل يدر عائد مستمر بنظام اشتراكات شهرية أو سنوية مع مستويات صلاحيات متطورة.",
    detailsEn: "Transform concepts into persistent multi-tenant services. Equipped with highly secure login, tier settings, and Stripe billing.",
    icon: "Cpu",
    priceFrom: 29000,
    deliveryDays: 45,
    category: "التطوير البرمجي",
    categoryEn: "Software Development",
    isActive: true,
    features: [
      "نظام إعداد اشتراكات وفواتير مرن ومتطور (Stripe/Billing)",
      "بنية بيانات عزل المستأجرين (Multi-Tenancy Isolation)",
      "لوحة تحكم إحصائية فائقة الجودة للمبيعات والنمو",
      "مستويات صلاحيات متعددة (صاحب العمل، مدير، موظف، مستخدم)",
      "لوحة تحكم للتحضير الآلي وإرسال البريد التسويقي"
    ],
    featuresEn: [
      "Highly adaptable dynamic multi-tier checkout (Stripe Billing)",
      "Advanced database multi-tenant isolation schemas",
      "Rich analytics panel representing MRR, churn, and registrations",
      "RBAC (Role Based Access Control) levels",
      "Automated welcoming emails & newsletter templates generator"
    ],
    deliverables: [
      "كود مصدر كامل منظم وهندسة Microservices",
      "صفحة هبوط تسويقية فاخرة لجلب المشتركين",
      "لوحة كبار الإحصائيات للمدير العام ومراقبة السيولة",
      "صيانة دورية وترقية للخوادم لمدة سنة كاملة"
    ],
    deliverablesEn: [
      "Complete backend/frontend source bundle structured modularly",
      "High-converting marketing homepage & signup funnel",
      "System Master admin screen monitoring all databases",
      "1 year of managed cloud uptime & scaling backup"
    ],
    steps: [
      "دراسة الجدوى التقنية وهندسة الأنظمة وتدفق المعالجة",
      "تصميم الهوية البرمجية وقاعدة البيانات",
      "برمجة الخوادم وتأمين معرّفات الدخول الثنائي",
      "دمج بوابات الدفع واكتشاف الاحتيال والضرائب",
      "إطلاق البيئة الإنتاجية المستقرة واختبار الأحمال"
    ],
    stepsEn: [
      "Technical viability report & system flow formulation",
      "Software visual styling & schema diagrams",
      "Secure API development with multi-factor auth config",
      "Payment gateway, tax laws, and auto-invoicing setups",
      "Uptime testing & deployment launch"
    ]
  },
  {
    id: "serv_ai",
    name: "مواءمة وحلول الذكاء الاصطناعي",
    nameEn: "Custom AI & LLM Solutions",
    description: "تكامل خدمات الذكاء الاصطناعي بنماذج لغوية لبناء مساعدين أذكياء وتحليل البيانات واستخراج المعرفة.",
    descriptionEn: "Integrating Gemini and state-of-the-art AI systems for predictive tasks and knowledge bases.",
    details: "نساعد شركتك في معالجة مئات الطلبات والوثائق تلقائيًا من خلال بناء محركات ذكاء اصطناعي تفكر وتجيب بناء على بيانات شركتك السرية بدقة متناهية.",
    detailsEn: "Empower operations with smart conversational layers, semantic routing, and text automation.",
    icon: "Sparkles",
    priceFrom: 15000,
    deliveryDays: 20,
    category: "الذكاء الاصطناعي والأتمتة",
    categoryEn: "AI & Automation",
    isActive: true,
    features: [
      "بناء مساعد ذكي مخصص مدعوم بنماذج Gemini المتطورة",
      "تحليل المستندات الطويلة واستخلاص الجداول والبيانات آليًا",
      "محركات توليد نصوص وتقارير ذكية بنقرة واحدة",
      "التكامل الصوتي وتوليد النصوص اللغوية",
      "مستويات عالية من الخصوصية وحماية بيانات منشأتك"
    ],
    featuresEn: [
      "Corporate chat assistants integrating advanced Gemini API schemas",
      "Multi-format document scanning & structured JSON data extractor",
      "One-click reports draft generation based on database inputs",
      "Speech-to-text transcription and smart summary services",
      "Private deployment paths protecting commercial secrets"
    ],
    deliverables: [
      "واجهات المساعد الذكي للشركات مدمجة بموقعك",
      "لوحة تحكم لإضافة المستندات والملفات وتدريب النموذج",
      "تقرير الكفاءة البرمجية واستهلاك الـ Tokens",
      "ضمان الاستبدال والحماية ضد الاختراقات اللغوية"
    ],
    deliverablesEn: [
      "Integrated secure AI widgets fitted to company web portals",
      "Dynamic dashboard panel for context upload and direct ingestion",
      "API usage performance maps and budget capping gauges",
      "6 months update package for core prompt updates"
    ],
    steps: [
      "تحديد حالات الاستخدام وجدوى البيانات وجودتها",
      "تصميم وهندسة الـ Prompts وهندسة الاسترجاع RAG",
      "بناء مستودع البيانات ومزامنة الملفات الواردة",
      "تطوير الواجهات والربط البرمجي مع الخادم",
      "اختبار جودة الإجابات والدرع الأمني ضد الهجمات"
    ],
    stepsEn: [
      "Identification of scenarios & validation of data viability",
      "Prompt engineering design & Retrieval-Augmented Generation (RAG) structure",
      "Embedding database setups with automatic file ingestion",
      "Interface build-out and REST API mapping",
      "Accuracy benchmark runs & jailbreak prevention checks"
    ]
  },
  {
    id: "serv_automation",
    name: "أتمتة الأعمال وسير العمل الذكي",
    nameEn: "Intelligent Workflow Automation",
    description: "ربط وتكامل الأنظمة والبرامج المختلفة لتنفيذ المهام المتكررة آلياً دون تدخل بشري وتقليص التكاليف.",
    descriptionEn: "Integrating platforms like Zapier, Make, and backend APIs to eliminate manual tasks.",
    details: "تخلص من إدخال البيانات يدويًا والمهام المكررة. نقوم بربط نظام خدمة العملاء لديك مع المحاسبة والبريد لتعمل كفريق عمل آلي يعمل على مدار الساعة.",
    detailsEn: "Eradicate repetitive data transcription. We bridge customer CRMs, accounting systems, and messaging triggers.",
    icon: "Repeat",
    priceFrom: 5000,
    deliveryDays: 10,
    category: "الذكاء الاصطناعي والأتمتة",
    categoryEn: "AI & Automation",
    isActive: true,
    features: [
      "ربط أنظمة CRM مع برامج المحاسبة (سيلز فورس، زوهو، قيود)",
      "أتمتة إرسال الفواتير وعروض الأسعار بمجرد الطلب",
      "بناء لوحات متابعة لتحديثات سير العمل فوريًا",
      "إشعارات تلقائية عبر الواتساب والبريد للمبيعات والعملاء",
      "تقليل الخطأ البشري في إدخال البيانات بنسبة 99%"
    ],
    featuresEn: [
      "Bridging CRMs with ERP or local accounting systems",
      "Auto-generating PDFs for invoices/quotes and sending instantly",
      "Unified pipeline trackers monitoring continuous flows",
      "Automated custom WhatsApp templates and email dispatches",
      "Shrinking manual input error rates down to under 1%"
    ],
    deliverables: [
      "خريطة سير العمل الرقمية الموثقة مع حسابات الربط",
      "حزمة برمجية/سيناريو ربط جاهز ومفعل",
      "لوحة مراقبة لمتابعة سير الحزم دون أخطاء",
      "ضمان وصيانة لسير العمل لمدة 3 أشهر"
    ],
    deliverablesEn: [
      "Documented master diagram of the integration logic and flows",
      "Fully configuration-tested live scenarios & scripts",
      "Logs monitor indicating success/error rates on tasks",
      "3 months support for API token updates and maintenance"
    ],
    steps: [
      "تحليل المهام اليدوية والخطوات الحالية للموظفين",
      "رسم المخطط الانسيابي وتحديد الـ APIs ونقاط الوصل",
      "بناء واختبار السيناريو المبدئي في بيئة تجريبية",
      "معالجة سيناريوهات الفشل وإرسال تنبيهات الطوارئ",
      "إطلاق التكامل ومراقبة نتائج التوفير الفعلي"
    ],
    stepsEn: [
      "Auditing daily manual logs & system interfaces",
      "Flowchart sketching & identifying specific API hooks",
      "Constructing and dry-running triggers in sandbox modules",
      "Setting fallbacks & failure-alert pipelines",
      "Deploying the automation & evaluating ROI savings"
    ]
  },
  {
    id: "serv_gov",
    name: "إدارة البوابات الحكومية والتحول الرقمي",
    nameEn: "Govt Portals & Operations Setup",
    description: "إعداد وتأسيس الأنظمة والملفات التشغيلية للمنشآت لتسهيل المعاملات مع الجهات الحكومية والتشغيلية.",
    descriptionEn: "Complete orchestration of official government agency integrations, compliance, and portals.",
    details: "نساعد الشركات والمصانع والمؤسسات داخل المملكة لتهيئة الربط والامتثال الكامل مع بوابات قوى، مدد، بلدي، الزكاة والضريبة والجمارك، وتكامل الفاتورة الإلكترونية.",
    detailsEn: "Assisting Saudi organizations in aligning with Qiwa, Muqeem, Zatca Fatoora integrations, and compliance standards.",
    icon: "ShieldAlert",
    priceFrom: 9000,
    deliveryDays: 12,
    category: "الاستشارات والتشغيل الحكومى",
    categoryEn: "Consulting & Operations",
    isActive: true,
    features: [
      "تأسيس ملفات المنشأة وربطها بنظام الفوترة المعتمد",
      "تكامل المرحلة الثانية للفاتورة الإلكترونية (ZATCA Stage 2)",
      "برمجة أنظمة الموارد البشرية لتوافق أنظمة وزارة الموارد البشرية",
      "أنظمة تنبيهات آلية لتواريخ التراخيص والغرامات",
      "استشارات امتثال كاملة وحماية خصوصية بيانات الموظفين"
    ],
    featuresEn: [
      "Assembling corporate legal data inside modern systems",
      "Full ZATCA Phase 2 E-Invoicing SDK integration",
      "Synchronizing internal HRM portals to comply with local labor regulations",
      "Uptime alert modules targeting licensing and regulatory deadlines",
      "Consulting on Saudi PDPL (Personal Data Protection Law)"
    ],
    deliverables: [
      "نظام إلكتروني مهيأ للفوترة الحكومية المعتمدة",
      "شهادات التكامل البرمجي والامتثال الموثقة",
      "دليل التدريب القانوني والفني لإدارة الأنظمة والملفات",
      "اشتراك استشارات تشغيلية لمدة 3 أشهر"
    ],
    deliverablesEn: [
      "Invoicing portal compliant with official regulations",
      "Integration approvals and compliance validation receipts",
      "Operator training guidelines and compliance literature",
      "3 months corporate advisory SLA retainer"
    ],
    steps: [
      "دراسة ملفات المنشأة الحالية ومطابقتها للمعايير والأنظمة",
      "التهيئة البرمجية لوحدات الربط والـ certificates والأكواد",
      "إرسال فواتير تجريبية واختبار استجابة بوابات الربط الفدرالية",
      "تفعيل الحسابات والتدريب الميداني لفريق المالية والتشغيل",
      "المتابعة الدورية وسد الفجوات التنظيمية بالكامل"
    ],
    stepsEn: [
      "Corporate file audit versus updated legal statutes",
      "Cryptographic certificate configurations and SDK setup",
      "Simulated sandboxed invoice reporting runs with government gateways",
      "Full-scale production activation & training of finance department",
      "Operational review and compliance sign-off"
    ]
  },
  {
    id: "serv_cloud",
    name: "الحوسبة السحابية وهندسة الخوادم",
    nameEn: "Cloud Systems & DevOps Architecture",
    description: "تأسيس خوادم فائقة الأمان وسريعة الاستجابة على AWS أو Google Cloud أو خوادم محلية موثوقة.",
    descriptionEn: "Deploying high-availability infrastructure on AWS, GCP, or secure Oracle cloud hosting.",
    details: "نصمم بنى تحتية سحابية متقدمة لمنتجاتك لتبقى عاملة على الدوام بنسبة 99.9%، مع توفير كبير في التكاليف الشهرية بفضل استراتيجيات توزيع الموارد.",
    detailsEn: "Design auto-scaling failover systems ensuring uninterrupted enterprise capabilities with premium cloud optimization.",
    icon: "Cloud",
    priceFrom: 11000,
    deliveryDays: 14,
    category: "البنية التحتية والتشغيل",
    categoryEn: "Infrastructure & Security",
    isActive: true,
    features: [
      "تصميم شبكات افتراضية خاصة ومحمية بالكامل (VPC)",
      "إعداد توازن الأحمال والتوسع التلقائي (Auto-scaling)",
      "نظم تخزين سحابية احتياطية دورية مشفرة",
      "تتبع حركات ومعدلات استجابة الخادم فوريًا (Grafana/Prometheus)",
      "تقليص تكاليف عقود الخوادم السنوية بنسبة تصل حتى 40%"
    ],
    featuresEn: [
      "Private Network Segregation (VPC / Subnets)",
      "High Availability clusters & auto-scaling strategies",
      "Secure encrypted off-site backup pipelines",
      "Uptime status tracking telemetry (Grafana, Prometheus, Datadog)",
      "Upto 40% reduction of wasteful server configurations"
    ],
    deliverables: [
      "لوحة إدارة الخوادم والحسابات بملكية مطلقة",
      "مجلد الأجهزة والشيفرات البرمجية لتجهيز البنية التحتية (IaC)",
      "تقارير اختبار الأداء السحابي وتحمل الضغط المرتفع",
      "دعم ومتابعة لسلامة التشغيل على مدار الساعة لمدة شهر"
    ],
    deliverablesEn: [
      "Root cloud accounts ownership and billing profiles handover",
      "Infrastructure-as-Code scripts (Terraform/Ansible files)",
      "Stress test and performance benchmark metrics",
      "1 month round-the-clock DevOps operational oversight"
    ],
    steps: [
      "تحليل الحجم المتوقع للبيانات والزوار وسرعة الرشاقة المطلوبة",
      "رسم المخطط السحابي للشبكات والخوادم والخدمات المساعدة",
      "كتابة كود البنية التحتية وتأمين جدران النار وقفل المنافذ",
      "ترحيل قواعد البيانات والملفات دون انقطاع للخدمة",
      "تفعيل المراقبة الدائمة لضمان استقرار التشغيل بالكامل"
    ],
    stepsEn: [
      "Analysis of data sizes, visitor requests volume, and agile priorities",
      "Drafting cloud system schematics showing instances & database replicas",
      "Infrastructure-as-Code development with tight firewall definitions",
      "Uptime-safe live migration of existing services & databases",
      "Publishing telemetry boards and alarms"
    ]
  },
  {
    id: "serv_security",
    name: "الأمن السيبراني وتقييم الثغرات",
    nameEn: "Cyber Security & Penetration Testing",
    description: "حماية أصولك الرقمية وبيانات عملائك من خلال فحص واكتشاف الثغرات وتأمين الأنظمة وتدريب موظفيك.",
    descriptionEn: "Comprehensive penetration testing, vulnerability assessment, and threat mitigation.",
    details: "الأمان هو جوهر الثقة. نقوم بمحاكاة الاختراق للتحقق من صمود تطبيقك أو موقعك أمام الهجمات الخبيثة وتطبيق معايير أمن المعلومات العالمية.",
    detailsEn: "Secure organizational trust. We emulate modern bad-actor schemes to reinforce source security postures.",
    icon: "Shield",
    priceFrom: 14000,
    deliveryDays: 18,
    category: "البنية التحتية والتشغيل",
    categoryEn: "Infrastructure & Security",
    isActive: true,
    features: [
      "فحص ثغرات الويب والتطبيقات (OWASP Top 10)",
      "مراجعة الكود البرمجي واكتشاف الثغرات المخفية",
      "تقييم الأمان الداخلي للشبكات اللاسلكية والخوادم",
      "إعداد سياسات الأمن والتعافي من الكوارث",
      "تزويدك بتقرير فني شامل بالثغرات مع طرق علاجها"
    ],
    featuresEn: [
      "Web/App vulnerability tests mapping to official OWASP standard checklists",
      "In-depth manual code audit spotting embedded secrets and leaks",
      "Internal network penetration mapping and network access audits",
      "Disaster recovery and incident response handbook drafting",
      "Comprehensive executive brief showing discovered flaws and resolution remedies"
    ],
    deliverables: [
      "تقرير فحص الثغرات الفني والإداري الصادر بالخطة العلاجية",
      "تقديم الاستشارات وتوجيه المبرمجين لسد الثغرات المكتشفة",
      "شهادة اجتياز الفحص الأمني المبدئي للموقع/الأنظمة",
      "فحص إعادة التحقق بعد سد الثغرات مجانًا"
    ],
    deliverablesEn: [
      "Full technical audit showing visual proofs of exploitative concepts",
      "Advisory meetings assisting programmers in fixing code vulnerabilities",
      "Vulnerability assessment badge of secure compliance",
      "Complementary re-scan verifying remediation solutions"
    ],
    steps: [
      "تحديد نوع ونطاق الفحص المسموح به والموافقات الرسمية",
      "الاستطلاع السلبي والنشط وجمع المعلومات عن الأنظمة",
      "تنفيذ محاولات الاختراق المنظم والمحاكاة الآمنة",
      "تجهيز التقرير النهائي مصنفًا حسب الخطورة (عالية، متوسطة، لو)",
      "تقديم العرض التوضيحي للثغرات واقتراحات الحماية"
    ],
    stepsEn: [
      "Specifying authorization boundaries & official testing agreements",
      "Passive and active reconnaissance compiling system targets",
      "Simulated exploitation passes safely executing payload patterns",
      "Drafting action-driven matrix highlighting risks (Critical, High, Medium, Low)",
      "Remediation review call showcasing vulnerabilities"
    ]
  },
  {
    id: "serv_support",
    name: "الدعم الفني الشامل وعقود التشغيل SLA",
    nameEn: "Continuous Tech Support & SLAs",
    description: "عقود دعم فني وتشغيل دورية تضمن استمرارية خدماتك وحل المشكلات فور ظهورها لراحة بالك.",
    descriptionEn: "Continuous operations monitoring, daily maintenance, and rapid troubleshooting SLA plans.",
    details: "لا تقلق بشأن تعطل أنظمتك التقنية بعد الآن. فريق دعم يتواجد على مدار الساعة ليراقب خوادمك ويتدخل فورًا لإصلاح الأعطال الطارئة وضمان الأداء.",
    detailsEn: "Eradicate downtime worries. Our continuous monitoring systems flag latency issues to preserve revenue streams.",
    icon: "Lifebuoy",
    priceFrom: 4000,
    deliveryDays: 30, // Monthly basis
    category: "البنية التحتية والتشغيل",
    categoryEn: "Infrastructure & Security",
    isActive: true,
    features: [
      "فريق دعم فني متواجد عبر الواتساب والبريد والهاتف",
      "زمن استجابة سريع للغاية للحالات الحرجة (أقل من ساعة)",
      "المراقبة الدورية للخوادم واستقرار قاعدة البيانات",
      "تثبيت وتحديث حزم الأمان ومكافحة الفيروسات وتحديث البرمجيات",
      "رفع وإبلاغ بالتقارير الشهرية عن حالة المنصة البرمجية"
    ],
    featuresEn: [
      "Dedicated helpdesk support via WhatsApp, phone, and ticketing logs",
      "SLA guaranteeing critical issues response under 60 minutes",
      "24/7 server and database performance analytics monitoring",
      "Security patches installations and direct dependencies updates",
      "Comprehensive monthly uptime, performance, and usage dashboards"
    ],
    deliverables: [
      "حزمة نظام تذاكر مخصصة للمنشأة لتسجيل الطلبات",
      "تقارير شهرية مفصلة عن كفاءة تشغيل الأنظمة التقنية",
      "مكالمة شهرية مع المستشار التقني لمناقشة التطويرات",
      "ضمان جاهزية النظام لمواسم ذروة العمل"
    ],
    deliverablesEn: [
      "Exclusive support desk interface setup for internal staff",
      "Detailed monthly health check diagnostics & server metric sheets",
      "Monthly technology consultation brief targeting optimizations",
      "Prepared high-intensity season scaling plans"
    ],
    steps: [
      "دراسة وفهم البرمجة الخاصة بمنصاتك وأنواع الخوادم الحالية",
      "ربط وتثبيت أجهزة وبرمجيات المتابعة الآلية على سيرفرات الشركة",
      "تأسيس بيئة تواصل سريعة ونظام تذاكر الدعم الفني",
      "بدء مراقبة المنصات واستقبال وحل طلبات المشاكل اليومية",
      "عقد مراجعة الأداء الشهري وتقديم المقترحات التحسينية"
    ],
    stepsEn: [
      "Onboarding of system structures, code repositories, and credentials",
      "Integrating uptime instrumentation on client instances",
      "Allocating primary channels of communication, WhatsApp group & client SLA profile",
      "Launching active tracking and logging cases",
      "Reviewing metrics monthly to deliver stability suggestions"
    ]
  },
  {
    id: "serv_tenders",
    name: "إعداد العروض الفنية والمالية للمنافسات",
    nameEn: "Tenders & Proposal Advisory",
    description: "صياغة احترافية مميزة لعروضك التقنية لتفوز بالمنافسات والمناقصات الحكومية والخاصة التقنية.",
    descriptionEn: "Writing strategic technical proposals & financial pricing files winning major commercial tenders.",
    details: "نصيغ العروض والحلول التقنية بطريقة تنال على أعلى تقييم فني من لجان التحكيم والتقييم، مع بناء تسعير مالي مدروس يضمن ربحيتك العالية.",
    detailsEn: "Design layouts outlining software systems, gantt-charts, and realistic budgets that score top technical evaluations.",
    icon: "FileText",
    priceFrom: 12000,
    deliveryDays: 10,
    category: "الاستشارات والتشغيل الحكومى",
    categoryEn: "Consulting & Operations",
    isActive: true,
    features: [
      "تحليل كراسة الشروط والمواصفات (RFP) بدقة بالغة",
      "رسم وتصميم البنية الهندسية المقترحة للمشروع التقني",
      "كتابة منهجية التنفيذ وخطة إدارة المخاطر وتوزيع الموارد",
      "إعداد جدول كميات تقني دقيق ومسعر للبرمجيات والأنظمة",
      "تجهيز وتنسيق العرض النهائي بصورة ترقى لمستوى كبرى الشركات"
    ],
    featuresEn: [
      "In-depth analysis of Request for Proposal (RFP) constraints to extract key metrics",
      "Visual diagrams of recommended high-performance target system plans",
      "Structuring implementation methodology, risk matrix sheets, and timeline gantt charts",
      "Formulating complete Bills of Quantities (BOQ) covering dev hours, SaaS, and infrastructure",
      "Stunning aesthetic layout design for proposals that command authority"
    ],
    deliverables: [
      "الملف النهائي للعرض الفني (PDF & Word)",
      "الملف النهائي للعرض المالي وجدول الكميات (Excel)",
      "تصاميم ومخططات معمارية عالية الجودة للعرض الفني",
      "تعديلات سريعة حتى موعد تسليم المنافسة"
    ],
    deliverablesEn: [
      "Ready-to-submit Technical Proposal document (Editable and PDF formatted)",
      "Pricing breakdown Excel sheet with adjustable formula models",
      "High-definition custom software structural architecture graphics",
      "Complementary rapid changes phase up to bid submission hour"
    ],
    steps: [
      "عقد جلسة عمل لدراسة كراسة الشروط وتوزيع المهام",
      "بناء الإطار الفني وتصميم معمارية النظام واختيار الحلول",
      "إعداد خطط العمل والمخططات وجداول التنفيذ الزمنية",
      "صياغة التسعير المالي الدقيق والبدائل الاقتصادية المتاحة",
      "المراجعة والتدقيق واللمسات التصميمية الفاخرة النهائية"
    ],
    stepsEn: [
      "Joint kick-off call analyzing RFP details & planning priorities",
      "Designing high-level logic structures matching specifications",
      "Populating milestones, Gantt charts, and specialized key personnel allocation profiles",
      "Structuring pricing parameters to balance profitability",
      "Grammatical refinement, proofreading, and premium visual layout design"
    ]
  },
  {
    id: "serv_ecommerce",
    name: "تصميم وتطوير المتاجر الإلكترونية",
    nameEn: "E-Commerce Luxury Stores",
    description: "بناء متاجر مخصصة تضمن تفاعل المشتري وسرعة الشراء وتتوافق مع لوائح التجارة الإقليمية والمحلية.",
    descriptionEn: "Highly conversion-focused, secure localized e-commerce platforms.",
    details: "متاجر مصممة لتجربة بيع سلسة، سواء كانت عبر سلة / زد أو برمجية خاصة بأداء مذهل يجذب العملاء ويرفع المبيعات بشكل مضاعف.",
    detailsEn: "Superb e-commerce engineering using Shopify, custom Jamstack setups, or Salla configurations.",
    icon: "ShoppingBag",
    priceFrom: 6500,
    deliveryDays: 12,
    category: "التطوير البرمجي",
    categoryEn: "Software Development",
    isActive: true,
    features: [
      "تصميم ثيم متجاوب وفخم وفريد ومحبب للمتسوق",
      "ربط متكامل مع بوابات الدفع (مدى، تمارا، تابي، فيزا)",
      "ربط شركات الشحن والتوصيل (سمسا، أرامكس، سبل)",
      "تهيئة متكاملة لجوجل أناليتكس وبكسل منصات التواصل للترويج",
      "محرك ذكي للسلات المهجورة لإعادة استهداف العملاء"
    ],
    featuresEn: [
      "Ultra-responsive luxurious theme design custom tailored to target aesthetics",
      "Seamless integrations with Mada, Visa, checkout apps, and deferred payment plans (Tabby/Tamara)",
      "Syncing shipping partners (SMSA, Aramex, Saudi Post SPL) into automated dispatch queues",
      "Advanced conversions tracking setups (Facebook Pixel, Google Analytics 4, TikTok pixels)",
      "Smart cart abandonment triggered reminder flows"
    ],
    deliverables: [
      "متجر إلكتروني جاهز بنسبة 100% لاستقبال الطلبات الفعلي",
      "تصميم 5 بنرات تسويقية مجانية للمنتجات الرئيسية",
      "دليل بالفيديو يشرح كيفية إضافة المنتجات وتعديل الأسعار",
      "دعم ومساندة ممتدة لعملية الإطلاق والتشغيل"
    ],
    deliverablesEn: [
      "Turnkey fully-verified store accepting live orders & payments",
      "5 promotional web banners custom structured",
      "Complete visual CMS training file indicating order management guidelines",
      "30 days postpartum launch assistance warranty"
    ],
    steps: [
      "تحديد المنصة الأنسب وحصر المنتجات وبوابات الدفع المحددة",
      "تصميم هوية المتجر وتوزيع الأقسام والبنرات الجمالية",
      "ربط وسائل الدفع والخدمات اللوجستية وتفعيل حسابات العميل",
      "إدخال وتجربة المنتجات وسير العمل بالكامل وبطاقات الهدايا",
      "إطلاق المتجر وعقد ورشة تدريب فريق المبيعات والمنتجات"
    ],
    stepsEn: [
      "Selecting target platform framework and defining payment rules",
      "Styling custom components and uploading visual graphics",
      "Integrating processing endpoints & local shipment APIs",
      "Catalog upload, testing transactional checkouts & coupons",
      "Live launch and team management session"
    ]
  },
  {
    id: "serv_pm",
    name: "إدارة المشاريع التقنية والتحقق الاستشاري",
    nameEn: "Digital Project Management",
    description: "إشراف ومتابعة كامل للشركات المنفذة لمشروعك لضمان جودة الأكواد والتسليم في الميزانية والوقت المحددين.",
    descriptionEn: "Independent technical oversight and code review of developers, keeping your project within scope and budget.",
    details: "نحن نمثلك كشريك تقني خبير. نراقب تسليم الشركات التقنية الأخرى لمشروعاتك، ونراجع معمارية الكود، ونمنع التلاعب المالي أو سوء تقدير الجداول الزمنية.",
    detailsEn: "We act as your virtual Chief Technology Officer. We review code repositories to identify technical debt.",
    icon: "Briefcase",
    priceFrom: 16000,
    deliveryDays: 25,
    category: "الاستشارات والتشغيل الحكومى",
    categoryEn: "Consulting & Operations",
    isActive: true,
    features: [
      "إشراف وساطة تقنية كطرف ثالث مستقل وموثوق للملاك",
      "مراجعة معايير جودة الكود والأطر البرمجية والخوادم للمطورين",
      "إدارة نطاق العمل والموافقة أو رفض المطالبات المالية الإضافية",
      "إصدار تقارير دورية بالأداء والمخاطر التقنية المكتشفة",
      "إشراف على استلام الأكواد والملكيات الفكرية ونقل الخوادم"
    ],
    featuresEn: [
      "Independent virtual CTO consulting on behalf of business owners",
      "Professional repository review and software technical debt analysis",
      "Scope validation rejecting unjustified developer charge requests",
      "Scheduled technical efficiency, backlog velocity, and risk reviews",
      "Supervising official database password handovers and deployment transitions"
    ],
    deliverables: [
      "تقارير تقييم جودة تسليمات الشركات المبرمجة بالمعايير العالمية",
      "مخططات لإدارة مخاطر انقطاع المبرمجين والشركات البديلة",
      "توقيع ومطابقة الفواتير المالية مع منجَزات العمل الفعلية",
      "تأمين تسليم الملفات البرمجية الأصلية وحسابات الاستضافة"
    ],
    deliverablesEn: [
      "Standard quality review audit showing grading of developer repositories",
      "Business continuity plan identifying alternate dev agencies",
      "Authenticated milestone completion review sheets authorizing release of payments",
      "Absolute secure credentials and code-base handover validation"
    ],
    steps: [
      "قراءة وحصر العقود التقنية الحالية وكراس الشروط والمطالبات",
      "إجراء تحليل وفحص كامل لجميع الأكواد السابقة والبيئة الحالية",
      "التوافق مع أطراف التطوير ووضع مؤشرات الأداء الحازمة KPIs",
      "متابعة الاجتماعات الدورية والتحقق الصارم من التسليمات",
      "تسجيل نجاح النقل والوصول للاستقلالية والمخرجات السليمة"
    ],
    stepsEn: [
      "Comprehensive review of current dev contracts, deliverables lists, and outstanding disputes",
      "Thorough repository audits, checkouts, and testing current deployment",
      "Aligning with developer agencies & defining strict performance milestone APIs",
      "Periodic retrospective audits confirming code-delivery states",
      "Authorized absolute handover verification"
    ]
  }
];

export const DEFAULT_PACKAGES: Package[] = [
  {
    id: "pkg_basic",
    name: "الباقة الأساسية",
    nameEn: "Basic Starter",
    price: 6900,
    deliveryDays: 14,
    revisions: 2,
    support: "دعم فني عبر البريد (30 يوم)",
    supportEn: "Email support (30 days)",
    features: [
      "تصميم وبناء الخدمات الأساسية المطلوبة",
      "لوحة تحكم مبسّطة لإدخال وتعديل النصوص والبيانات",
      "متوافق بالكامل مع جميع الشاشات والجوالات",
      "كود نظيف مع ضمان للمشاكل الفنية الكبرى لمدة شهر"
    ],
    featuresEn: [
      "Core functionality designs deployed standardly",
      "Lightweight CMS panel to populate texts/configurations",
      "100% responsive fluid interface styling",
      "Standard framework code with 30-day major bug warranty"
    ]
  },
  {
    id: "pkg_pro",
    name: "الباقة الاحترافية (الأكثر طلبًا)",
    nameEn: "Professional Pack (Recommended)",
    price: 14500,
    deliveryDays: 25,
    revisions: 5,
    support: "دعم فني مخصص واتساب وفون (90 يوم)",
    supportEn: "WhatsApp & direct phone priority SLA (90 days)",
    features: [
      "تصاميم UI/UX احترافية بالكامل قبل البرمجة على Figma",
      "تخصيص كامل لواجهات ووظائف البرمجة والأنظمة والتقارير",
      "ربط بوابات دفع ممتدة وإشعارات واتساب مبرمجة مسبقًا",
      "تكامل تحليلات متكامل ومراقبة تحركات العملاء",
      "ضمان فني ودعم وصيانة لمدة 3 أشهر شاملة التعديلات الطفيفة"
    ],
    featuresEn: [
      "Bespoke premium Figma layout prototyping before coding starts",
      "Highly tailored logic setups, reporting grids, and databases",
      "Advanced payment triggers & automated WhatsApp templates Integration",
      "Custom analytics pipelines and customer navigation tracking",
      "90 days priority troubleshooting and warranty including minor edits"
    ]
  },
  {
    id: "pkg_enterprise",
    name: "باقة المنشآت والأنظمة المتكاملة",
    nameEn: "Enterprise Solution",
    price: 32000,
    deliveryDays: 45,
    revisions: 99, // Unlimited
    support: "مدير مشاريع خاص ودعم طارئ على مدار الساعة SLA",
    supportEn: "Dedicated Technical PM & 24/7 urgent SLA support portal",
    features: [
      "تأسيس البيئة على خادم مخصص للمنشأة لضمان السرعة والأمان الهائل",
      "تكامل الفاتورة الإلكترونية والربط الحكومي والخصائص المعقدة",
      "اختبار جدار ناري وفحص ثغرات شامل قبل وبعد إتمام التدشين مجانًا",
      "تغطية تدريبية ميدانية لموظفي المالية والإدارة مع كتابة مراجع مفصلة",
      "ضمان تشغيل ممتد لمدة سنة كاملة مع دعم مستمر لتعديلات النمو"
    ],
    featuresEn: [
      "Optimized dedicated host setup (AWS/GCP VPCs) for maximum performance",
      "Government API gateway matching and regulatory compliance flows",
      "Vulnerability checks and standard white-box penetration audit coverage included",
      "On-site operational workshops with interactive manuals",
      "12-month fully covered enterprise availability SLA and ongoing growth support"
    ]
  }
];

export const DEFAULT_FAQ: FAQ[] = [
  {
    id: "faq_1",
    question: "كيف تبدأ عملية العمل معكم في Business Developers؟",
    questionEn: "How do we initialize the project tracking with Business Developers?",
    answer: "نبدأ فورًا بعقد ورشة عمل مجانية مع مستشارنا التقني لدراسة متطلبات منشأتكم وتحديد نطاق العمل بكراسة فنية متكاملة قبل طلب أي تحويل مالي لتضمنوا رضاكم وتستوعبوا خطوات النجاح.",
    answerEn: "We kick off with a free joint consulting call to outline scope documents, clear deliverables, and estimated timelines before requesting payments."
  },
  {
    id: "faq_2",
    question: "هل أحصل على ملكية الكود المصدري الأصلي؟",
    questionEn: "Do I secure 100% ownership of the custom source code?",
    answer: "نعم، بكل تأكيد. جميع مخرجاتنا البرمجية تُسلّم لكم بالكامل مع حقوق ملكية فكرية مطلقة وخلفية نظيفة مسجلة باسم شركتكم في خوادم التطبيقات ومستودعات GitHub.",
    answerEn: "Absolutely. Standard contract terms handover full source code repositories and IP rights directly to your company upon project completion."
  },
  {
    id: "faq_3",
    question: "ما هي طرق الدفع المعتمدة في المتجر؟",
    questionEn: "What are the integrated transactional payment channels available?",
    answer: "نوفر بوابات الدفع الإلكتروني الأمنة بالكامل مثل مدى Mada، فيزا، ماستركارد، تحويل بنكي على حساباتنا الرسمية، بالإضافة لإمكانية إصدار فواتير ضريبية معتمدة وطلب عروض أسعار رسمية للجهات الحكومية والشركات.",
    answerEn: "We support Mada, Visa, MasterCard secure checkouts, official corporate bank transfers, and generate formal tax-inclusive quotes for corporate finance approvals."
  },
  {
    id: "faq_4",
    question: "هل يمكنني التعديل والإضافة على الخدمات لاحقاً؟",
    questionEn: "Am I capable of modifying or editing features in the future?",
    answer: "نعم، نصمم جميع الأنظمة والواجهات كأجزاء مستقلة ومطابقة لأفضل الممارسات البرمجية العالمية (Modular Architecture)، مما يجعل تعديلها أو ربطها بأنظمة أخرى لاحقاً أمرًا سهلاً وبسيطًا لفريق عملكم أو أي فريق خارجي.",
    answerEn: "Yes. Our software uses clean modular architecture, which simplifies functional upgrades or external API mappings down the road for your internal developers."
  }
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: "t_1",
    name: "م. خالد السديري",
    nameEn: "Eng. Khaled Al-Sudairi",
    role: "الرئيس التنفيذي للتكنولوجيا",
    roleEn: "Chief Technology Officer",
    company: "مجموعة المجد للتجارة والاستثمار",
    companyEn: "Al-Majd Group",
    text: "تعاملنا مع Business Developers لتطوير أنظمة التشغيل الخاصة بنا وربطها آلياً، وكان العمل يفوق التوقعات بحرفية وسرعة لم نشهدها من قبل. الدعم الفني لديهم سريع ومستشاروهم على معرفة عميقة بالسوق السعودي.",
    textEn: "Business Developers modernized our workflow automations. Enterprise execution speed and deep Saudi market expertise was stellar. Fast, reliable, and highly professional engineering.",
    rating: 5
  },
  {
    id: "t_2",
    name: "أ. سارة الحربي",
    nameEn: "Sarah Al-Harbi",
    role: "مديرة المشاريع والتحول الرقمي",
    roleEn: "Digital Transformation Director",
    company: "منصة نماء لخدمات اللوجستيات",
    companyEn: "Namaa Logistics Platform",
    text: "متاجرهم وتطبيقاتهم الرقمية تنبض بالفخامة والسهولة للمستهلك النهائي. قمنا بتسجيل قفزة تبلورت في زيادة المبيعات بمجرد تدشين واجهة المستخدم الجديدة وسرعة الطلب الفائقة.",
    textEn: "Their luxury design paradigms elevated client satisfaction and accelerated checkouts. Our sales volumes have seen noticeable expansion since launching their new custom UI interface.",
    rating: 5
  },
  {
    id: "t_3",
    name: "د. فهد القحطاني",
    nameEn: "Dr. Fahad Al-Qahtani",
    role: "المستشار العام والنائب الإداري",
    roleEn: "General Counsel & Operations VP",
    company: "الشركة الوطنية للحلول الأمنية والرقمية",
    companyEn: "National Security & Digital Solutions Co.",
    text: "أفضل فريق في كتابة العروض وتحليل كراسات المناقصات، بفضلهم كسبنا مناقصتين هائلتين العام المنصرم. فهمهم للتفاصيل الفنية والمالية ممتد وفريد.",
    textEn: "Outstanding tender and Technical Proposal formulations. Under their guidance, we successfully secured two landmark government contracts last year. Unparalleled attention to details.",
    rating: 5
  }
];

export const DEFAULT_PARTNERS: Partner[] = [
  { id: "p_1", name: "AWS Partner Network", logoUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&h=60&q=80" },
  { id: "p_2", name: "Google Cloud Silver Partner", logoUrl: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=120&h=60&q=80" },
  { id: "p_3", name: "ZATCA Comply Saudi", logoUrl: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=120&h=60&q=80" },
  { id: "p_4", name: "Saudi Qiwa Authorized Integration", logoUrl: "https://images.unsplash.com/photo-1557683311-eac922347aa1?auto=format&fit=crop&w=120&h=60&q=80" }
];

export const DEFAULT_CMS: CMSContent = {
  heroTitle: "حلول تقنية ذكية لنمو أعمالك",
  heroTitleEn: "Smart Digital Solutions for Scaling Enterprise",
  heroSub: "مطور بكسل متكامل لتقنياتها واستشاراتها الرقمية الفخمة لتستحق منشأتك المكانة الريادية التي ترجوها.",
  heroSubEn: "Delivering bespoke, luxurious, secure enterprise tech modules and strategic proposals engineered with Saudi Vision 2030 standards.",
  aboutBrief: "في Business Developers، نثق بأن الفخامة والأناقة في التصميم تعكسان قوة حلولنا التقنية. نحن شركة سعودية متكاملة لتقديم الاستشارات وإدارة المشاريع وهندسة البرمجيات والأنظمة بأداء مذهل يتوافق مع أعلى المقاييس العالمية والمحلية.",
  aboutBriefEn: "At Business Developers, we believe luxury styling and code precision define digital authority. Based in Saudi Arabia, we formulate enterprise solutions spanning custom web portals, mobile apps, secure systems, and government alignment services.",
  vision: "أن نكون الشريك التقني والاستشاري الأول الأكثر موثوقية والمفضل للشركات الكبرى والريادية الباحثة عن التميز والتحول الرقمي الفاخر على مستوى الشرق الأوسط.",
  visionEn: "To become the premier trusted consulting partner for regional organizations and high-growth enterprises aiming for exquisite digital leadership.",
  mission: "بناء تطبيقات وأنظمة ومقترحات رقمية فائقة الجودة لتمكين أصحاب الأعمال الفاخرة من التوسع السهل وابتكار حلول تقنية فريدة تدر عائداً مستمراً وترقى بالصناعة.",
  missionEn: "Engineering supreme code architectures, automations, and advisory manuals that optimize enterprise efficiency and generate sustainable value.",
  whyUs: [
    { title: "جودة معمارية الكود", desc: "نبني برمجيات سريعة ومنظمة تتوافق مع أفضل معايير البرمجة وهندسة البرامج العالمية.", titleEn: "Sovereign Source Code", descEn: "Clean, performant TypeScript modules formatted to withstand extreme traffic loads." },
    { title: "أمان وثقة سيبرانية", desc: "نهتم بحماية البيانات وتطبيق معايير وزارة الاتصالات وهيئة الأمن السيبراني.", titleEn: "Military-Grade Security", descEn: "Rigorous penetration metrics and strict data governance protocols applied consistently." },
    { title: "فهم عميق للسوق السعودي", desc: "نطور ونربط مع جميع البوابات الحكومية التشغيلية (قوى، بلدي، مدد، زكاة وضريبة).", titleEn: "Deep Saudi Market Insight", descEn: "Native integrations for localized corporate portals like Qiwa, Zatca Phase 2, and local gateways." },
    { title: "فريق استشاري نخبة", desc: "مستشارون معتمدون ومهندسو برمجيات لتكون رحلتك التقنية آمنة وخالية من الهدر المالي.", titleEn: "Expert Advisory Elite", descEn: "Seasoned strategic architects guarding business requirements and budgets against financial waste." }
  ]
};

export const DEFAULT_SETTINGS: AppSettings = {
  storeName: "Business Developers | بيزنس ديفيلوبرز",
  storeNameEn: "Business Developers",
  contactEmail: "businesdevelopers@gmail.com",
  contactPhone: "+966 50 123 4567",
  vatRate: 15,
  currencySymbol: "ر.س",
  currencySymbolEn: "SAR",
  whatsappNumber: "+966501234567",
  address: "طريق الملك فهد، برج الفيصلية، الرياض، المملكة العربية السعودية",
  addressEn: "King Fahd Road, Al Faisaliah Tower, Riyadh, Saudi Arabia",
  linkedin: "https://linkedin.com/company/business-developers",
  twitter: "https://twitter.com/busines_dev"
};

// Seed 3 baseline mock orders for the admin panel representation
export const DEFAULT_ORDERS: Order[] = [
  {
    id: "ord_1",
    orderNumber: "BD-2026-1032",
    customerName: "سليمان بن عبد العزيز",
    companyName: "شركة اليمامة القابضة",
    phone: "+966555123456",
    email: "s.yamama@yamama.com.sa",
    serviceId: "serv_saas",
    serviceName: "تطوير أنظمة SaaS السحابية",
    packageName: "الباقة الاحترافية (الأكثر طلبًا)",
    requirementDescription: "نحتاج إلى نظام موظفين وعقود رقمية متكامل يربط مع نظام وزارة الموارد البشرية مع محرك دفع مخصص للاشتراكات مدمج بالمنصة.",
    attachmentName: "project_scope_v2.pdf",
    paymentMethod: "visa_master",
    paymentStatus: "paid",
    status: "in_progress",
    subtotal: 14500,
    taxAmount: 2175,
    totalAmount: 16675,
    createdAt: "2026-06-09T14:30:00Z",
    internalNotes: "تم تعيين المهندس علي لمراجعة مخططات قاعدة البيانات. تم ترحيل واجهة المستخدم لمرحلة الموافقة المبدئية مع العميل.",
    statusHistory: [
      { status: "new", timestamp: "2026-06-09T14:30:00Z", note: "تلقي الطلب آلياً عبر بوابة المتجر الإلكتروني" },
      { status: "review", timestamp: "2026-06-09T15:00:00Z", note: "قام المدير بالتحقق من وثيقة السكوب ووجدها مطابقة مع الباقة" },
      { status: "in_progress", timestamp: "2026-06-10T10:00:00Z", note: "بدء كتابة الكود المصدري وربط الفوترة" }
    ]
  },
  {
    id: "ord_2",
    orderNumber: "BD-2026-1033",
    customerName: "د. هتون الجابري",
    companyName: "مستشفى رعاية الأمل التخصصي",
    phone: "+966503928172",
    email: "h.jabri@hope-care.sa",
    serviceId: "serv_ai",
    serviceName: "مواءمة وحلول الذكاء الاصطناعي",
    packageName: "باقة المنشآت والأنظمة المتكاملة",
    requirementDescription: "طلب تهيئة روبوت دردشة معزز RAG مخصص لاستخلاص تقارير المرضى والملفات الطبية وتحليل مستندات الفحوصات وتحديد التوصيات العلاجية تلقائيًا بناء على قاعدة بيانات المستشفى الخاصة المأمنة.",
    attachmentName: "medical_data_flow.docx",
    paymentMethod: "bank_transfer",
    paymentStatus: "pending",
    status: "review",
    subtotal: 32000,
    taxAmount: 4800,
    totalAmount: 36800,
    createdAt: "2026-06-10T08:15:00Z",
    internalNotes: "بإنتظار التحقق من التحويل البنكي الوارد من البنك الأهلي السعودي. تم تجهيز العقد الرسمي المعتمد للتوقيع.",
    statusHistory: [
      { status: "new", timestamp: "2026-06-10T08:15:00Z", note: "تم إنشاء الطلب واختيار الدفع بتحويل بنكي" },
      { status: "review", timestamp: "2026-06-10T09:00:00Z", note: "بانتظار إشعار البنك بالتحويل للمبلغ الإجمالي 36,800 ر.س" }
    ]
  },
  {
    id: "ord_3",
    orderNumber: "BD-2026-1034",
    customerName: "م. تركي القاسم",
    companyName: "مؤسسة خطى الابتكار للاتصالات",
    phone: "+966548293041",
    email: "turki@innovstep.com",
    serviceId: "serv_tenders",
    serviceName: "إعداد العروض الفنية والمالية للمنافسات",
    packageName: "بدون باقة (طلب عرض سعر مخصص)",
    requirementDescription: "لدينا كراسة شروط لمنافسة تزويد جهة حكومية بنظام تتبع مركبات وتطبيق سائقين، ونريد إعداد الملفين المالي والفني بالكامل وتسليمها قبل الموعد النهائي في 25 يونيو.",
    attachmentName: "rfp_telemetry_official.pdf",
    paymentMethod: "quote_request",
    paymentStatus: "pending",
    status: "new",
    subtotal: 12000,
    taxAmount: 1800,
    totalAmount: 13800,
    createdAt: "2026-06-11T02:10:00Z",
    internalNotes: "طلب عرض سعر ومنافسة حساسة جدًا. تم تكليف مستشار المناقصات أسامة للاتصال بالعميل واستكمال التفاصيل الاستراتيجية والتسعيرية.",
    statusHistory: [
      { status: "new", timestamp: "2026-06-11T02:10:00Z", note: "تم تقديم الطلب آليا وسيتواصل مندوب المبيعات قريبًا" }
    ]
  }
];

export const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: "cust_1",
    name: "سليمان بن عبد العزيز",
    companyName: "شركة اليمامة القابضة",
    phone: "+966555123456",
    email: "s.yamama@yamama.com.sa",
    createdAt: "2026-06-09T14:30:00Z",
    internalNotes: "عميل VIP، مهتم دائمًا بالسرعة وحلول الأمان. يرغب في عمل ترقية لاحقة لخوادم الحوسبة السحابية الخاصة به لشبكات AWS."
  },
  {
    id: "cust_2",
    name: "د. هتون الجابري",
    companyName: "مستشفى رعاية الأمل التخصصي",
    phone: "+966503928172",
    email: "h.jabri@hope-care.sa",
    createdAt: "2026-06-10T08:15:00Z",
    internalNotes: "الجهة مهتمة بامتثال لائحة حماية البيانات الشخصية السعودية PDPL بشكل صارم في جميع الأنظمة."
  },
  {
    id: "cust_3",
    name: "م. تركي القاسم",
    companyName: "مؤسسة خطى الابتكار للاتصالات",
    phone: "+966548293041",
    email: "turki@innovstep.com",
    createdAt: "2026-06-11T02:10:00Z",
    internalNotes: "يتنافس بشكل دوري على مناقصات الاتصالات وتقنية المعلومات الحكومية في بوابات اعتماد."
  }
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat_web", name: "تطوير المواقع", nameEn: "Web Development", description: "تصميم وبرمجة بوابات ومواقع متقدمة", icon: "Globe", showOnHome: true, sortOrder: 1 },
  { id: "cat_apps", name: "تطوير التطبيقات", nameEn: "App Development", description: "تطبيقات هواتف ذكية متكاملة وهجينة", icon: "Smartphone", showOnHome: true, sortOrder: 2 },
  { id: "cat_ai", name: "الذكاء الاصطناعي", nameEn: "Artificial Intelligence", description: "أتمتة ذكية وموديلات لغوية مخصصة", icon: "Sparkles", showOnHome: true, sortOrder: 3 },
  { id: "cat_cloud", name: "الحوسبة السحابية", nameEn: "Cloud Computing", description: "هندسة البنى التحتية والخوادم الآمنة", icon: "Cloud", showOnHome: true, sortOrder: 4 },
  { id: "cat_sec", name: "الأمن السيبراني", nameEn: "Cybersecurity", description: "اختبارات اختراق وحماية البيانات الحساسة", icon: "Shield", showOnHome: true, sortOrder: 5 },
  { id: "cat_pm", name: "إدارة المشاريع التقنية", nameEn: "IT Project Management", description: "رقابة وضمان جودة الكود والبرمجيات", icon: "Briefcase", showOnHome: false, sortOrder: 6 },
  { id: "cat_ops", name: "الخدمات التشغيلية", nameEn: "Operational Services", description: "تشغيل وصيانة خوادم المنصات", icon: "Repeat", showOnHome: false, sortOrder: 7 },
  { id: "cat_consult", name: "الاستشارات التقنية", nameEn: "Technical Consultation", description: "حوكمة تقنية وتوجيه معماري للمشاريع", icon: "FileText", showOnHome: false, sortOrder: 8 },
  { id: "cat_tenders", name: "المنافسات والعروض الفنية", nameEn: "Tenders & Technical Proposals", description: "صياغة عروض تقنية فائزة للمناقصات والمنافسات", icon: "FileSpreadsheet", showOnHome: false, sortOrder: 9 },
  { id: "cat_subs", name: "الاشتراكات والباقات", nameEn: "Subscriptions & Bundles", description: "حزم تشغيل شهرية وسنوية مرنة", icon: "Layers", showOnHome: false, sortOrder: 10 }
];

// Helper functions to persist all stores securely
export function initializeDB() {
  if (typeof window === "undefined") return;
  
  if (!localStorage.getItem("bd_categories")) {
    localStorage.setItem("bd_categories", JSON.stringify(DEFAULT_CATEGORIES));
  }
  if (!localStorage.getItem("bd_services")) {
    localStorage.setItem("bd_services", JSON.stringify(DEFAULT_SERVICES));
  }
  if (!localStorage.getItem("bd_packages")) {
    localStorage.setItem("bd_packages", JSON.stringify(DEFAULT_PACKAGES));
  }
  if (!localStorage.getItem("bd_faqs")) {
    localStorage.setItem("bd_faqs", JSON.stringify(DEFAULT_FAQ));
  }
  if (!localStorage.getItem("bd_testimonials")) {
    localStorage.setItem("bd_testimonials", JSON.stringify(DEFAULT_TESTIMONIALS));
  }
  if (!localStorage.getItem("bd_partners")) {
    localStorage.setItem("bd_partners", JSON.stringify(DEFAULT_PARTNERS));
  }
  if (!localStorage.getItem("bd_cms")) {
    localStorage.setItem("bd_cms", JSON.stringify(DEFAULT_CMS));
  }
  if (!localStorage.getItem("bd_settings")) {
    localStorage.setItem("bd_settings", JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem("bd_orders")) {
    localStorage.setItem("bd_orders", JSON.stringify(DEFAULT_ORDERS));
  }
  if (!localStorage.getItem("bd_customers")) {
    localStorage.setItem("bd_customers", JSON.stringify(DEFAULT_CUSTOMERS));
  }
}

export function getFromDB<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  const stored = localStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored) as T;
    } catch (e) {
      return defaultValue;
    }
  }
  return defaultValue;
}

export function saveToDB<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}
