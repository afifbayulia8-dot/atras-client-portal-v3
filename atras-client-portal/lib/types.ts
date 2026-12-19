export type Role = "client" | "super_admin";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // demo only — replace with real auth (e.g. Supabase) in production
  role: Role;
  clientId?: string;
  title?: string;
}

export interface FileRef {
  name: string;
  size: number;
  type: string;
  url?: string; // data URL or /public path
}

export interface PIC {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface SiteNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  /** Compact label used for client badges (e.g. "BRIN"). */
  shortName?: string;
  industry: string;
  address: string;
  website: string;
  phone: string;
  email: string;
  pics: PIC[];
  siteNotes: SiteNote[];
  createdAt: string;
}

export type ProjectStatus = "Planning" | "In Progress" | "On Hold" | "Completed" | "Archived";

export interface Project {
  id: string;
  clientId: string;
  name: string;
  location: string;
  poRefs: string[];
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  summary: string;
  /** When true, client users may upload photo documentation to this project. */
  clientPhotoUpload?: boolean;
  updatedAt: string;
  createdAt: string;
}

export type PhaseStatus = "Not Started" | "In Progress" | "Completed" | "Blocked";

export interface Phase {
  id: string;
  projectId: string;
  order: number;
  title: string;
  status: PhaseStatus;
  startDate: string;
  endDate: string;
  summary: string;
}

export type IndentStatus = "Indented" | "In Transit" | "Staging" | "Delivered" | "Installed";

export interface IndentItem {
  id: string;
  projectId: string;
  name: string;
  brand: string;
  model: string;
  sku: string;
  poRef: string;
  qty: number;
  tier: "Tier 1" | "Tier 2";
  status: IndentStatus;
  eta: string;
  notes: string;
  updatedAt: string;
}

export type PermitStatus = "Draft" | "Submitted" | "Approved" | "Expired" | "Rejected";

export interface Permit {
  id: string;
  projectId: string;
  title: string;
  type: string;
  refNo: string;
  validFrom: string;
  validUntil: string;
  status: PermitStatus;
  file?: FileRef;
  notes: string;
  updatedAt: string;
}

export type PhotoCategory = "Before" | "Progress" | "Rack / Cabling" | "Finished" | "Issue / Finding";

export interface Photo {
  id: string;
  projectId: string;
  title: string;
  description: string;
  category: PhotoCategory;
  src: string;
  takenAt: string;
  uploadedAt: string;
  uploaderName: string;
}

export type DocCategory = "Assessments" | "Certifications" | "Drawings" | "Handover";

export interface DocumentItem {
  id: string;
  projectId: string;
  title: string;
  category: DocCategory;
  version: string;
  notes: string;
  file?: FileRef;
  uploadedAt: string;
  uploaderName: string;
}

export type CommercialKind = "quotation" | "po" | "invoice";
export type PaymentTerm = "100% Paid" | "50% DP Paid" | "Unpaid" | "Overdue" | "N/A";
export type Validity = "Active" | "7-day lock" | "Approved" | "Expired" | "Closed";

export interface Commercial {
  id: string;
  projectId: string;
  kind: CommercialKind;
  number: string;
  scope: string;
  issueDate: string;
  validity: Validity;
  paymentTerm: PaymentTerm;
  amount: number;
  file?: FileRef;
  /** For a PO created from an approved quotation: that quotation's id. */
  sourceQuoteId?: string;
  updatedAt: string;
}

export type RFQStatus = "Submitted" | "Under Review" | "Quoted" | "Approved" | "Declined";

export interface RFQItem {
  id: string;
  category: string;
  brand: string;
  model: string;
  qty: number;
  notes: string;
}

export interface RFQ {
  id: string;
  number: string;
  clientId: string;
  projectId: string | null;
  title: string;
  urgency: "Standard" | "Urgent";
  targetDate: string;
  items: RFQItem[];
  attachments: FileRef[];
  notes: string;
  status: RFQStatus;
  quoteFile?: FileRef;
  /** Quotation (Commercials) created from this RFQ. */
  quotationId?: string;
  adminNote: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type EntityType =
  | "project"
  | "phase"
  | "indent"
  | "permit"
  | "photo"
  | "document"
  | "commercial"
  | "rfq"
  | "client"
  | "comment";

export interface Comment {
  id: string;
  entityType: EntityType;
  entityId: string;
  clientId: string;
  projectId: string | null;
  authorName: string;
  authorRole: Role;
  text: string;
  createdAt: string;
}

export type ActivityCategory = "Indent" | "Permits" | "Photos" | "Documents" | "Commercials" | "Comments" | "RFQs" | "Projects";

export interface Activity {
  id: string;
  clientId: string;
  projectId: string | null;
  entityType: EntityType;
  entityId: string;
  category: ActivityCategory;
  actorName: string;
  actorRole: Role;
  actionLabel: string;
  description: string;
  timestamp: string;
  targetUrl: string;
}

export interface DB {
  version: number;
  users: User[];
  clients: Client[];
  projects: Project[];
  phases: Phase[];
  indentItems: IndentItem[];
  permits: Permit[];
  photos: Photo[];
  documents: DocumentItem[];
  commercials: Commercial[];
  rfqs: RFQ[];
  comments: Comment[];
  activity: Activity[];
}
