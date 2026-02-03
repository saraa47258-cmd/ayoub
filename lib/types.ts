export type UserRole = "admin" | "employee";

export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  email?: string;
  phone?: string;
  department?: string;
  jobTitle?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  createdBy?: string;
  lastLoginAt?: string;
  avatar?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export type ComplaintStatus = "open" | "in_progress" | "closed";

export interface Complaint {
  id: string;
  date: string;
  complainantName: string;
  phone: string;
  subject: string;
  fileNumber: string;
  details: string;
  status: ComplaintStatus;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}

export interface ComplaintAction {
  id: string;
  complaintId: string;
  action: string;
  actionDate: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}

export type DailyEventPeriod = "morning" | "evening";

export interface DailyEvent {
  id: string;
  date: string;
  period: DailyEventPeriod;
  employeeName: string;
  fileNumber: string;
  patientName?: string;
  injuryType?: string;
  policeStation?: string;
  /** المنشور (نص المنشور أو الإعلان) */
  circular?: string;
  notes: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}

export const COMPLAINT_STATUS_LABELS: Record<ComplaintStatus, string> = {
  open: "مفتوحة",
  in_progress: "قيد الإجراء",
  closed: "مغلقة",
};

export const PERIOD_LABELS: Record<DailyEventPeriod, string> = {
  morning: "صباحية",
  evening: "مسائية",
};

/** ثلاجة حفظ الجثمان */
export interface CorpseStorage {
  id: string;
  employeeName: string;
  deceasedName: string;
  fileNumber: string;
  nationality: string;
  age: string;
  deathType: string;
  affiliatedCenter: string;
  storageDate: string;
  deliveryDate?: string;
  recipientName?: string;
  deliveryEmployeeName?: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}
