export interface Service {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  details: string;
  detailsEn: string;
  icon: string; // lucide icon name
  priceFrom: number;
  deliveryDays: number;
  category: string;
  categoryEn: string;
  isActive: boolean;
  features: string[];
  featuresEn: string[];
  deliverables: string[];
  deliverablesEn: string[];
  steps: string[];
  stepsEn: string[];
  
  // Newly Added Fields for Extensive Products & Services Management
  mainImage?: string;
  images?: string[]; // Gallery items
  basePrice?: number;
  salePrice?: number;
  discountActive?: boolean;
  discountStart?: string;
  discountEnd?: string;
  vatRate?: number; // e.g., 15%
  vatInclusive?: boolean; // inclusive/exclusive VAT check
  type?: "service" | "package" | "digital" | "subscription" | string; // Type of product
  availabilityStatus?: "available" | "unavailable" | "soon";
  visibility?: "visible" | "draft" | "hidden";
  createdAt?: string;
  updatedAt?: string;
  clientRequirements?: string;
  expectedOutputs?: string;
  sortOrder?: number;
  serviceFaqs?: FAQ[];
  isFeaturedOnHome?: boolean;
  isNewService?: boolean;
  isSpecialOffer?: boolean;
  orderMethod?: "direct" | "quote" | "consultation" | "whatsapp" | "custom_form";
  
  // Digital Product Parameters
  digitalFileLink?: string;
  digitalFileName?: string;
  downloadLimit?: number;
  downloadExpiryDays?: number;
  showAfterPaymentOnly?: boolean;

  // Subscription Parameters
  subscriptionPeriod?: "monthly" | "quarterly" | "annually" | string;
  autoRenew?: boolean;
  subscriptionStart?: string;
  subscriptionEnd?: string;
  subscriptionStatus?: string;

  // Embedded associated packages
  associatedPackages?: Package[];
}

export interface Package {
  id: string;
  name: string;
  nameEn: string;
  price: number;
  deliveryDays: number;
  revisions: number;
  support: string;
  supportEn: string;
  features: string[];
  featuresEn: string[];
  isActive?: boolean;
  includesSupport?: boolean;
  includesConsultation?: boolean;
}

export interface CartItem {
  id: string; // unique item id (serviceId + packageId option)
  service: Service;
  selectedPackage: Package | null; // null if custom quote
  price: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  companyName?: string;
  phone: string;
  email: string;
  serviceId: string;
  serviceName: string;
  packageName: string;
  requirementDescription: string;
  attachmentName?: string;
  paymentMethod: "bank_transfer" | "mada" | "visa_master" | "quote_request";
  paymentStatus: "pending" | "paid" | "failed";
  status: "new" | "review" | "awaiting_payment" | "in_progress" | "completed" | "cancelled";
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  createdAt: string;
  internalNotes?: string;
  statusHistory: { status: string; timestamp: string; note: string }[];
}

export interface Customer {
  id: string;
  name: string;
  companyName?: string;
  phone: string;
  email: string;
  createdAt: string;
  internalNotes?: string;
}

export interface CMSContent {
  heroTitle: string;
  heroTitleEn: string;
  heroSub: string;
  heroSubEn: string;
  aboutBrief: string;
  aboutBriefEn: string;
  vision: string;
  visionEn: string;
  mission: string;
  missionEn: string;
  whyUs: { title: string; desc: string; titleEn: string; descEn: string }[];
}

export interface FAQ {
  id: string;
  question: string;
  questionEn: string;
  answer: string;
  answerEn: string;
}

export interface Testimonial {
  id: string;
  name: string;
  nameEn: string;
  role: string;
  roleEn: string;
  company: string;
  companyEn: string;
  text: string;
  textEn: string;
  rating: number;
}

export interface Partner {
  id: string;
  name: string;
  logoUrl: string;
}

export interface AppSettings {
  storeName: string;
  storeNameEn: string;
  contactEmail: string;
  contactPhone: string;
  vatRate: number; // e.g. 15
  currencySymbol: string;
  currencySymbolEn: string;
  whatsappNumber: string;
  address: string;
  addressEn: string;
  linkedin: string;
  twitter: string;
}

export type ClientType = "individual" | "corporate" | "government" | "non_profit";
export type UserRole = "client" | "admin" | "staff";

export interface PortalUser {
  id: string;
  fullName: string;
  companyName?: string;
  phone: string;
  email: string;
  password?: string;
  clientType: ClientType;
  taxNumber?: string;
  commercialRegistration?: string;
  city?: string;
  address?: string;
  businessType?: string;
  logoUrl?: string;
  role: UserRole;
  createdAt: string;
  twoFactorEnabled?: boolean;
}

export interface PortalInvoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  dateIssued: string;
  subtotal: number;
  vatAmount: number;
  totalAmount: number;
  status: "unpaid" | "pending_verification" | "paid" | "refunded" | "cancelled";
  bankTransferReceipt?: string; // name/url of uploaded transfer slip
}

export interface PortalMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  attachmentName?: string;
  createdAt: string;
}

export interface PortalNotification {
  id: string;
  userId: string;
  text: string;
  textEn: string;
  type: "status_changed" | "invoice_issued" | "payment_received" | "file_delivered" | "approval_required" | "new_message";
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface PortalFile {
  id: string;
  orderId: string;
  name: string;
  size?: string;
  uploadedBy: UserRole;
  type: "uploader" | "deliverable";
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  icon?: string;
  showOnHome?: boolean;
  sortOrder?: number;
}

