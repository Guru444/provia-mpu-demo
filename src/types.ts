export type Language = 'de' | 'tr';

export type ViewMode = 'web' | 'mobile' | 'split' | 'lawfirm';

export type CaseReason = 'alkohol' | 'drogen' | 'punkte' | 'straftaten';

export type CaseStatus = 'neu' | 'in_vorbereitung' | 'abstinenz_aktiv' | 'mpu_bereit' | 'abgeschlossen';

export type DocumentStatus = 'in_pruefung' | 'genehmigt' | 'nachforderung';

export type AppointmentStatus = 'angefragt' | 'bestaetigt' | 'verschoben' | 'storniert' | 'teilgenommen';

export type AppointmentType = 'erstgespraech' | 'einzelsitzung' | 'gruppenseminar' | 'mpu_simulation';

export interface StaffMember {
  id: string;
  name: string;
  roleDe: string;
  roleTr: string;
  avatarInitials: string;
  color: string;
  email: string;
  availability: string;
}

export interface ClientDocument {
  id: string;
  titleDe: string;
  titleTr: string;
  category: 'ausweis' | 'abstinenz' | 'behoerde' | 'vollmacht' | 'bescheinigung' | 'sonstiges';
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  uploadedBy: 'client' | 'team' | 'behoerde';
  status: DocumentStatus;
  visibleToClient: boolean;
  sharedWithLawFirm: boolean;
}

export interface AbstinenceTest {
  id: string;
  type: 'haaranalyse' | 'urin_unangekuendigt';
  titleDe: string;
  titleTr: string;
  date: string; // YYYY-MM-DD or "Unangekündigt / Habersiz"
  status: 'geplant' | 'eingereicht' | 'geprueft' | 'ausstehend';
  reminder7Days: boolean; // true for haaranalyse, strictly false for unannounced urine
  labName?: string;
}

export interface QuestionnaireItem {
  id: string;
  titleDe: string;
  titleTr: string;
  status: 'offen' | 'ausgefuellt' | 'geprueft';
  updatedAt: string;
  questions: {
    id: string;
    labelDe: string;
    labelTr: string;
    answer: string;
  }[];
}

export interface InternalNote {
  id: string;
  authorId: string;
  createdAt: string;
  contentDe: string;
  contentTr: string;
  category: 'psychologie' | 'verwaltung' | 'behoerde';
}

export interface ClientTask {
  id: string;
  titleDe: string;
  titleTr: string;
  dueDate: string;
  completed: boolean;
  assignedTo: 'client' | 'team';
  priority: 'hoch' | 'mittel' | 'normal';
}

export interface InvoiceItem {
  id: string;
  titleDe: string;
  titleTr: string;
  amountEur: number;
  date: string;
  status: 'bezahlt' | 'offen' | 'angebot';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actionDe: string;
  actionTr: string;
  source: 'web' | 'mobile' | 'system' | 'lawfirm';
}

export interface ClientCase {
  id: string;
  caseNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  birthDate: string;
  preferredLanguage: Language;
  reason: CaseReason;
  reasonDetailDe: string;
  reasonDetailTr: string;
  status: CaseStatus;
  assignedStaffId: string;
  progress: number;
  targetMpuDate: string;
  packageInfo: {
    nameDe: string;
    nameTr: string;
    totalSessions: number;
    usedSessions: number;
    cancellationWindowHours: number;
    lateCancelFeeEur: number;
  };
  vollmacht: {
    status: 'ausstehend' | 'signiert';
    signedAt?: string;
    signatureDataUrl?: string;
    templateCode: string;
  };
  aktenanforderung: {
    authorityName: string;
    authorityAddress: string;
    status: 'nicht_gesendet' | 'bereit' | 'gesendet' | 'eingegangen';
    sentAt?: string;
    expectedReturnDate?: string;
    deliveryMethod: 'beA (Elektronisch)' | 'Einschreiben (Post)' | 'Verschlüsselte E-Mail';
  };
  abstinenz: {
    required: boolean;
    programDe: string;
    programTr: string;
    startDate: string;
    endDate: string;
    monthsCompleted: number;
    monthsTotal: number;
    tests: AbstinenceTest[];
  };
  documents: ClientDocument[];
  questionnaires: QuestionnaireItem[];
  internalNotes: InternalNote[];
  tasks: ClientTask[];
  invoices: InvoiceItem[];
  lawFirmAccess: {
    enabled: boolean;
    firmName: string;
    lawyerName: string;
    email: string;
    invitedAt: string;
    reasonDe: string;
    reasonTr: string;
  };
  auditLog: AuditLogEntry[];
}

export interface Appointment {
  id: string;
  titleDe: string;
  titleTr: string;
  type: AppointmentType;
  format: 'video' | 'vor_ort';
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  staffId: string;
  clientIds: string[];
  isGroup: boolean;
  capacity: number;
  status: AppointmentStatus;
  videoLink?: string;
  hoursUntilStart: number; // for demonstrating >24h vs <24h cancellation rule cleanly
  cancelFeeCharged?: number;
  attendance?: Record<string, 'teilgenommen' | 'ausstehend' | 'nicht_erschienen'>;
}

export interface ChatMessage {
  id: string;
  clientId: string;
  sender: 'client' | 'team';
  senderName: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface AiMessage {
  id: string;
  clientId: string;
  sender: 'client' | 'ai';
  text: string;
  timestamp: string;
}

export interface ToastNotification {
  id: string;
  title: string;
  description: string;
  source: 'web' | 'mobile' | 'system' | 'lawfirm';
}
