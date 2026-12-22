import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Appointment,
  AppointmentType,
  AiMessage,
  ChatMessage,
  ClientCase,
  DocumentStatus,
  Language,
  StaffMember,
  ToastNotification,
  ViewMode,
} from '../types';
import {
  initialAiMessages,
  initialAppointments,
  initialClients,
  initialMessages,
  initialStaff,
} from '../data/mockData';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  activeMobileClientId: string;
  setActiveMobileClientId: (id: string) => void;
  selectedWebClientId: string | null;
  setSelectedWebClientId: (id: string | null) => void;
  staff: StaffMember[];
  clients: ClientCase[];
  appointments: Appointment[];
  messages: ChatMessage[];
  aiMessages: AiMessage[];
  toasts: ToastNotification[];
  dismissToast: (id: string) => void;

  // Actions
  signVollmacht: (clientId: string, signatureDataUrl: string) => void;
  sendAuthorityRequest: (
    clientId: string,
    authorityName: string,
    deliveryMethod: ClientCase['aktenanforderung']['deliveryMethod']
  ) => void;
  markAuthorityReceived: (clientId: string) => void;
  uploadClientDocument: (clientId: string, titleDe: string, titleTr: string, fileName: string, category?: ClientCase['documents'][0]['category']) => void;
  updateDocumentStatus: (clientId: string, docId: string, status: DocumentStatus) => void;
  toggleLawFirmAccess: (clientId: string, enabled: boolean) => void;
  toggleDocumentLawFirmShare: (clientId: string, docId: string) => void;
  reassignClient: (clientId: string, staffId: string) => void;
  addInternalNote: (clientId: string, content: string, category: 'psychologie' | 'verwaltung' | 'behoerde') => void;
  addClientTask: (clientId: string, title: string) => void;
  toggleTaskComplete: (clientId: string, taskId: string, source: 'web' | 'mobile') => void;
  updateQuestionnaireAnswer: (clientId: string, qId: string, questionId: string, answer: string) => void;
  sendChatMessage: (clientId: string, sender: 'client' | 'team', text: string) => void;
  askAiAssistant: (clientId: string, text: string) => void;
  bookAppointment: (params: {
    clientId: string;
    staffId: string;
    type: AppointmentType;
    format: 'video' | 'vor_ort';
    date: string;
    startTime: string;
    source: 'web' | 'mobile';
  }) => { ok: boolean; error?: string };
  confirmAppointment: (appointmentId: string) => void;
  cancelAppointment: (appointmentId: string, source: 'web' | 'mobile') => void;
  hasSlotConflict: (staffId: string, date: string, startTime: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function nowTimeStr() {
  const d = new Date();
  return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

function nowFullStr() {
  return `22.12.2026, ${nowTimeStr()}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default language MUST be German ('de')
  const [lang, setLang] = useState<Language>('de');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'de'
        ? 'ProVia MPU — Verwaltungsportal & Klienten-App'
        : 'ProVia MPU — Yönetim Paneli & Müşteri Uygulaması';
  }, [lang]);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [activeMobileClientId, setActiveMobileClientId] = useState<string>('client-1');
  const [selectedWebClientId, setSelectedWebClientId] = useState<string | null>(null);

  const [staff] = useState<StaffMember[]>(initialStaff);
  const [clients, setClients] = useState<ClientCase[]>(initialClients);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [aiMessages, setAiMessages] = useState<AiMessage[]>(initialAiMessages);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const pushToast = (title: string, description: string, source: ToastNotification['source']) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, description, source }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const appendAudit = (
    client: ClientCase,
    actor: string,
    actionDe: string,
    actionTr: string,
    source: 'web' | 'mobile' | 'system' | 'lawfirm'
  ): ClientCase => ({
    ...client,
    auditLog: [
      {
        id: `log-${Date.now()}`,
        timestamp: nowFullStr(),
        actor,
        actionDe,
        actionTr,
        source,
      },
      ...client.auditLog,
    ],
  });

  const signVollmacht = (clientId: string, signatureDataUrl: string) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const fullName = `${c.firstName} ${c.lastName}`;
        const updated: ClientCase = {
          ...c,
          progress: Math.min(100, c.progress + 8),
          vollmacht: {
            ...c.vollmacht,
            status: 'signiert',
            signedAt: nowFullStr(),
            signatureDataUrl,
          },
          aktenanforderung: {
            ...c.aktenanforderung,
            status: c.aktenanforderung.status === 'nicht_gesendet' ? 'bereit' : c.aktenanforderung.status,
          },
          tasks: c.tasks.map((t) =>
            t.titleDe.toLowerCase().includes('vollmacht') ? { ...t, completed: true } : t
          ),
          documents: [
            {
              id: `doc-vm-${Date.now()}`,
              titleDe: 'Digital signierte Vollmacht (Kopie)',
              titleTr: 'Dijital İmzalı Vekâletname (Kopya)',
              category: 'vollmacht',
              fileName: `Vollmacht_${c.lastName}_Signiert.pdf`,
              fileSize: '385 KB',
              uploadedAt: '22.12.2026',
              uploadedBy: 'client',
              status: 'genehmigt',
              visibleToClient: true,
              sharedWithLawFirm: true,
            },
            ...c.documents,
          ],
        };
        return appendAudit(
          updated,
          fullName,
          'Digitale Vollmacht rechtsverbindlich über Klienten-App signiert',
          'Dijital vekâletname mobil uygulama üzerinden imzalandı',
          'mobile'
        );
      })
    );
    pushToast(
      lang === 'de' ? 'Vollmacht digital signiert' : 'Vekâletname Dijital İmzalandı',
      lang === 'de'
        ? 'Sofort in der zentralen Klientenakte synchronisiert — bereit für 1-Klick-Behördenantrag.'
        : 'Merkezi müşteri dosyasına anında işlendi — tek tıkla resmî dosya talebine hazır.',
      'mobile'
    );
  };

  const sendAuthorityRequest = (
    clientId: string,
    authorityName: string,
    deliveryMethod: ClientCase['aktenanforderung']['deliveryMethod']
  ) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const updated: ClientCase = {
          ...c,
          aktenanforderung: {
            ...c.aktenanforderung,
            authorityName,
            deliveryMethod,
            status: 'gesendet',
            sentAt: '22.12.2026',
            expectedReturnDate: '12.01.2027',
          },
        };
        return appendAudit(
          updated,
          'Dr. Claudia Becker',
          `Fahrerlaubnisakte bei ${authorityName} per ${deliveryMethod} angefordert`,
          `${authorityName} makamından ${deliveryMethod} ile sürücü belgesi dosyası talep edildi`,
          'web'
        );
      })
    );
    pushToast(
      lang === 'de' ? 'Aktenanforderung versendet' : 'Resmî Dosya Talebi Gönderildi',
      lang === 'de'
        ? `Antrag an ${authorityName} erfolgreich übermittelt.`
        : `${authorityName} makamına tek tıkla iletildi.`,
      'web'
    );
  };

  const markAuthorityReceived = (clientId: string) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const updated: ClientCase = {
          ...c,
          progress: Math.min(100, c.progress + 10),
          aktenanforderung: {
            ...c.aktenanforderung,
            status: 'eingegangen',
          },
          documents: [
            {
              id: `doc-fa-${Date.now()}`,
              titleDe: `Fahrerlaubnisakte (${c.aktenanforderung.authorityName})`,
              titleTr: `Resmî Sürücü Belgesi Dosyası (${c.aktenanforderung.authorityName})`,
              category: 'behoerde',
              fileName: `Fahrerlaubnisakte_${c.lastName}.pdf`,
              fileSize: '6,4 MB',
              uploadedAt: '22.12.2026',
              uploadedBy: 'behoerde',
              status: 'genehmigt',
              visibleToClient: true,
              sharedWithLawFirm: true,
            },
            ...c.documents,
          ],
        };
        return appendAudit(
          updated,
          'Thomas Richter',
          'Behördliche Fahrerlaubnisakte eingegangen und der Akte hinzugefügt',
          'Resmî sürücü belgesi dosyası ulaştı ve müşteri dosyasına eklendi',
          'web'
        );
      })
    );
    pushToast(
      lang === 'de' ? 'Fahrerlaubnisakte eingegangen' : 'Resmî Dosya Ulaştı',
      lang === 'de'
        ? 'Dokument wurde der zentralen Akte hinzugefügt.'
        : 'Resmî makam belgeleri müşteri dosyasına eklendi.',
      'web'
    );
  };

  const uploadClientDocument = (
    clientId: string,
    titleDe: string,
    titleTr: string,
    fileName: string,
    category: ClientCase['documents'][0]['category'] = 'abstinenz'
  ) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const updated: ClientCase = {
          ...c,
          documents: [
            {
              id: `doc-${Date.now()}`,
              titleDe,
              titleTr,
              category,
              fileName,
              fileSize: '1,1 MB',
              uploadedAt: '22.12.2026',
              uploadedBy: 'client',
              status: 'in_pruefung',
              visibleToClient: true,
              sharedWithLawFirm: false,
            },
            ...c.documents,
          ],
        };
        return appendAudit(
          updated,
          `${c.firstName} ${c.lastName}`,
          `Neues Dokument „${fileName}“ über Klienten-App hochgeladen`,
          `Yeni belge “${fileName}” mobil uygulamadan yüklendi`,
          'mobile'
        );
      })
    );
    pushToast(
      lang === 'de' ? 'Neues Dokument hochgeladen' : 'Yeni Belge Yüklendi',
      lang === 'de'
        ? `${fileName} erscheint sofort in der Prüfwarteschlange im Web-Dashboard.`
        : `${fileName} Web Yönetim Panelindeki inceleme kuyruğuna anında düştü.`,
      'mobile'
    );
  };

  const updateDocumentStatus = (clientId: string, docId: string, status: DocumentStatus) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const target = c.documents.find((d) => d.id === docId);
        const updated: ClientCase = {
          ...c,
          documents: c.documents.map((d) => (d.id === docId ? { ...d, status } : d)),
        };
        return appendAudit(
          updated,
          'Dr. Claudia Becker',
          `Dokument „${target?.fileName}“ als ${status === 'genehmigt' ? 'Genehmigt' : 'Nachforderung'} markiert`,
          `“${target?.fileName}” belgesi ${status === 'genehmigt' ? 'Onaylandı' : 'Ek Belge İstendi'} olarak güncellendi`,
          'web'
        );
      })
    );
    pushToast(
      lang === 'de' ? 'Dokumentstatus aktualisiert' : 'Belge Durumu Güncellendi',
      lang === 'de'
        ? 'Klient erhält automatisch eine Statusbenachrichtigung in der App.'
        : 'Müşterinin mobil uygulamasındaki inceleme durumu anında güncellendi.',
      'web'
    );
  };

  const toggleLawFirmAccess = (clientId: string, enabled: boolean) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const updated: ClientCase = {
          ...c,
          lawFirmAccess: {
            ...c.lawFirmAccess,
            enabled,
            invitedAt: enabled && c.lawFirmAccess.invitedAt === '-' ? '22.12.2026' : c.lawFirmAccess.invitedAt,
          },
        };
        return appendAudit(
          updated,
          'Dr. Claudia Becker',
          enabled ? 'Kanzleizugang (Kanzlei Dr. Weber & Partner) freigeschaltet' : 'Kanzleizugang widerrufen',
          enabled ? 'Avukatlık bürosu erişimi (Kanzlei Dr. Weber & Partner) açıldı' : 'Avukatlık bürosu erişimi kapatıldı',
          'web'
        );
      })
    );
  };

  const toggleDocumentLawFirmShare = (clientId: string, docId: string) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          documents: c.documents.map((d) =>
            d.id === docId ? { ...d, sharedWithLawFirm: !d.sharedWithLawFirm } : d
          ),
        };
      })
    );
    pushToast(
      lang === 'de' ? 'Kanzlei-Freigabe geändert' : 'Avukatlık Bürosu İzni Güncellendi',
      lang === 'de'
        ? 'Sichtbarkeit im Kanzlei-Portal sofort aktualisiert.'
        : 'Avukatlık bürosu portalındaki belge görünürlüğü anında güncellendi.',
      'lawfirm'
    );
  };

  const reassignClient = (clientId: string, staffId: string) => {
    const member = staff.find((s) => s.id === staffId);
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const updated = { ...c, assignedStaffId: staffId };
        return appendAudit(
          updated,
          'Dr. Claudia Becker',
          `Zuständigkeit an ${member?.name} übertragen`,
          `Dosya sorumluluğu ${member?.name} personeline devredildi`,
          'web'
        );
      })
    );
    pushToast(
      lang === 'de' ? 'Zuständigkeit übertragen' : 'Personel Devri Yapıldı',
      `${member?.name}`,
      'web'
    );
  };

  const addInternalNote = (clientId: string, content: string, category: 'psychologie' | 'verwaltung' | 'behoerde') => {
    if (!content.trim()) return;
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const updated: ClientCase = {
          ...c,
          internalNotes: [
            {
              id: `note-${Date.now()}`,
              authorId: 'staff-1',
              createdAt: nowFullStr(),
              contentDe: content,
              contentTr: content,
              category,
            },
            ...c.internalNotes,
          ],
        };
        return appendAudit(
          updated,
          'Dr. Claudia Becker',
          'Interne Gesprächsnotiz hinzugefügt (nicht sichtbar für Klient)',
          'Dahili görüşme notu eklendi (müşteriye gizli)',
          'web'
        );
      })
    );
  };

  const addClientTask = (clientId: string, title: string) => {
    if (!title.trim()) return;
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const updated: ClientCase = {
          ...c,
          tasks: [
            {
              id: `task-${Date.now()}`,
              titleDe: title,
              titleTr: title,
              dueDate: '30.12.2026',
              completed: false,
              assignedTo: 'client',
              priority: 'mittel',
            },
            ...c.tasks,
          ],
        };
        return appendAudit(
          updated,
          'Dr. Claudia Becker',
          `Neue Aufgabe zugewiesen: „${title}“`,
          `Yeni görev atandı: “${title}”`,
          'web'
        );
      })
    );
    pushToast(
      lang === 'de' ? 'Aufgabe synchronisiert' : 'Görev Senkronize Edildi',
      lang === 'de' ? 'Sofort in der Klienten-App sichtbar.' : 'Müşteri uygulamasında anında görüntülendi.',
      'web'
    );
  };

  const toggleTaskComplete = (clientId: string, taskId: string, source: 'web' | 'mobile') => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
        };
      })
    );
    pushToast(
      lang === 'de' ? 'Aufgabenstatus synchronisiert' : 'Görev Durumu Güncellendi',
      source === 'mobile'
        ? lang === 'de'
          ? 'Änderung aus der Klienten-App im Dashboard übernommen.'
          : 'Mobil uygulamadan yapılan güncelleme panele yansıdı.'
        : lang === 'de'
        ? 'Änderung im Dashboard mit Klienten-App synchronisiert.'
        : 'Paneldeki değişiklik mobil uygulamayla senkronize edildi.',
      source
    );
  };

  const updateQuestionnaireAnswer = (clientId: string, qId: string, questionId: string, answer: string) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          questionnaires: c.questionnaires.map((q) => {
            if (q.id !== qId) return q;
            return {
              ...q,
              status: 'ausgefuellt',
              updatedAt: '22.12.2026',
              questions: q.questions.map((qq) => (qq.id === questionId ? { ...qq, answer } : qq)),
            };
          }),
        };
      })
    );
  };

  const sendChatMessage = (clientId: string, sender: 'client' | 'team', text: string) => {
    if (!text.trim()) return;
    const client = clients.find((c) => c.id === clientId);
    const senderName =
      sender === 'client'
        ? `${client?.firstName} ${client?.lastName}`
        : 'Dr. Claudia Becker (ProVia Team)';
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        clientId,
        sender,
        senderName,
        text: text.trim(),
        timestamp: nowTimeStr(),
        read: sender === 'team',
      },
    ]);
    pushToast(
      sender === 'client'
        ? lang === 'de'
          ? 'Neue Klientennachricht'
          : 'Yeni Müşteri Mesajı'
        : lang === 'de'
        ? 'Nachricht an Klient gesendet'
        : 'Müşteriye Mesaj Gönderildi',
      text.trim().slice(0, 68),
      sender === 'client' ? 'mobile' : 'web'
    );
  };

  const askAiAssistant = (clientId: string, text: string) => {
    if (!text.trim()) return;
    const userMsg: AiMessage = {
      id: `ai-u-${Date.now()}`,
      clientId,
      sender: 'client',
      text: text.trim(),
      timestamp: nowTimeStr(),
    };

    const lower = text.toLowerCase();
    let reply = '';
    if (lang === 'de') {
      if (lower.includes('abstinenz') || lower.includes('haar') || lower.includes('urin')) {
        reply =
          'Bei Abstinenznachweisen gelten die CTU-Kriterien: Planbare Haaranalysen erhalten automatisch 7 Tage vor dem Termin eine Erinnerung. Unangekündigte Urinscreenings dürfen gemäß CTU-Vorgaben nicht vorab angekündigt werden — nach Einbestellung haben Sie 24 Stunden Zeit zur Probenabgabe.';
      } else if (lower.includes('storno') || lower.includes('absag') || lower.includes('termin') || lower.includes('kosten')) {
        reply =
          'Termine können bis zu 24 Stunden vor Beginn kostenfrei storniert oder verschoben werden — Ihre Beratungseinheit wird dann automatisch Ihrem Paket gutgeschrieben. Bei kurzfristiger Stornierung (< 24 Std.) fällt gemäß Vereinbarung eine Stornogebühr von 45,00 € an.';
      } else if (lower.includes('vollmacht') || lower.includes('akte') || lower.includes('behörde')) {
        reply =
          'Unter „Meine Akte“ können Sie die digitale Vollmacht direkt auf dem Bildschirm unterschreiben. Danach fordert das ProVia Beratungsteam Ihre Fahrerlaubnisakte mit einem Klick bei Ihrer Führerscheinstelle an.';
      } else {
        reply =
          'Vielen Dank für Ihre Frage! Als KI-Assistent kann ich Ihnen allgemeine Informationen zu MPU-Ablauf, Abstinenzprogrammen, Terminregeln und Dokumenten geben. Für individuelle psychologische Einschätzungen nutzen Sie bitte den Tab „Beratungsteam“.';
      }
    } else {
      if (lower.includes('abstinans') || lower.includes('saç') || lower.includes('idrar') || lower.includes('test')) {
        reply =
          'Abstinans belgelerinde CTU kriterleri geçerlidir: Planlı saç analizlerinden 7 gün önce otomatik hatırlatma alırsınız. Habersiz idrar testleri ise CTU kuralları gereği önceden bildirilmez — çağrı geldiğinde 24 saat içinde numune vermeniz gerekir.';
      } else if (lower.includes('iptal') || lower.includes('randevu') || lower.includes('ücret') || lower.includes('paket')) {
        reply =
          'Randevularınızı başlangıç saatinden 24 saat öncesine kadar ücretsiz iptal edebilir veya erteleyebilirsiniz; seans hakkınız paketinize otomatik iade edilir. 24 saatten az kala yapılan iptallerde sözleşme gereği 45,00 € iptal ücreti hesaplanır.';
      } else if (lower.includes('vekâlet') || lower.includes('vekalet') || lower.includes('imza') || lower.includes('dosya')) {
        reply =
          '“Dosyam” sekmesinden dijital vekâletnameyi ekran üzerinde doğrudan imzalayabilirsiniz. İmzanızın ardından danışmanlık ekibimiz ilgili Führerscheinstelle makamından resmî dosyanızı tek tıkla talep eder.';
      } else {
        reply =
          'Sorunuz için teşekkürler! Yapay Zeka Asistanı olarak MPU hazırlık süreci, abstinans testleri, belge yükleme ve randevu kuralları hakkında genel bilgi verebilirim. Kişisel psikolojik değerlendirmeler için “Danışmanlık Ekibi” sekmesinden ekibimize yazabilirsiniz.';
      }
    }

    const botMsg: AiMessage = {
      id: `ai-b-${Date.now() + 1}`,
      clientId,
      sender: 'ai',
      text: reply,
      timestamp: nowTimeStr(),
    };

    setAiMessages((prev) => [...prev, userMsg, botMsg]);
  };

  const hasSlotConflict = (staffId: string, date: string, startTime: string) => {
    return appointments.some(
      (a) =>
        a.staffId === staffId &&
        a.date === date &&
        a.startTime === startTime &&
        a.status !== 'storniert'
    );
  };

  const bookAppointment = (params: {
    clientId: string;
    staffId: string;
    type: AppointmentType;
    format: 'video' | 'vor_ort';
    date: string;
    startTime: string;
    source: 'web' | 'mobile';
  }): { ok: boolean; error?: string } => {
    if (hasSlotConflict(params.staffId, params.date, params.startTime)) {
      return {
        ok: false,
        error:
          lang === 'de'
            ? 'Zeitfenster bereits belegt — Terminkonflikt automatisch verhindert.'
            : 'Zaman dilimi dolu — çakışan randevu sistem tarafından engellendi.',
      };
    }

    const endHour = parseInt(params.startTime.split(':')[0], 10);
    const endTime = `${String(endHour).padStart(2, '0')}:50`;
    const isAutoConfirmed = params.source === 'web';
    const newId = `apt-${Date.now()}`;

    const titles: Record<AppointmentType, { de: string; tr: string }> = {
      erstgespraech: { de: 'Erstgespräch & Bestandsaufnahme', tr: 'Ön Görüşme & Durum Analizi' },
      einzelsitzung: { de: 'Einzelsitzung Verkehrspsychologie', tr: 'Bireysel Trafik Psikolojisi Seansı' },
      gruppenseminar: { de: 'Gruppenseminar MPU-Vorbereitung', tr: 'MPU Hazırlık Grup Semineri' },
      mpu_simulation: { de: 'MPU-Prüfungssimulation', tr: 'MPU Sınav Simülasyonu' },
    };

    const newAppt: Appointment = {
      id: newId,
      titleDe: titles[params.type].de,
      titleTr: titles[params.type].tr,
      type: params.type,
      format: params.format,
      date: params.date,
      startTime: params.startTime,
      endTime,
      staffId: params.staffId,
      clientIds: [params.clientId],
      isGroup: params.type === 'gruppenseminar',
      capacity: params.type === 'gruppenseminar' ? 8 : 1,
      status: isAutoConfirmed ? 'bestaetigt' : 'angefragt',
      videoLink:
        isAutoConfirmed && params.format === 'video'
          ? `https://meet.provia-mpu.de/s/${newId.slice(-6)}`
          : undefined,
      hoursUntilStart: 72,
      attendance: { [params.clientId]: 'ausstehend' },
    };

    setAppointments((prev) => [newAppt, ...prev]);

    // Deduct 1 session credit automatically from client package
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== params.clientId) return c;
        const updated: ClientCase = {
          ...c,
          packageInfo: {
            ...c.packageInfo,
            usedSessions: Math.min(c.packageInfo.totalSessions, c.packageInfo.usedSessions + 1),
          },
        };
        return appendAudit(
          updated,
          params.source === 'mobile' ? `${c.firstName} ${c.lastName}` : 'Dr. Claudia Becker',
          `Termin am ${params.date} (${params.startTime}) gebucht — 1 Einheit vom Paket abgezogen`,
          `${params.date} (${params.startTime}) randevusu oluşturuldu — 1 seans paketten düşüldü`,
          params.source
        );
      })
    );

    pushToast(
      lang === 'de' ? 'Termin erfolgreich gebucht' : 'Randevu Oluşturuldu',
      lang === 'de'
        ? '1 Beratungseinheit automatisch vom Paketkontingent abgezogen.'
        : '1 görüşme hakkı paket bakiyesinden otomatik düşüldü.',
      params.source
    );

    return { ok: true };
  };

  const confirmAppointment = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((a) => {
        if (a.id !== appointmentId) return a;
        return {
          ...a,
          status: 'bestaetigt',
          videoLink:
            a.format === 'video'
              ? a.videoLink || `https://meet.provia-mpu.de/s/${a.id.slice(-6)}`
              : undefined,
        };
      })
    );
    pushToast(
      lang === 'de' ? 'Termin bestätigt & Video-Link erstellt' : 'Randevu Onaylandı & Video Linki Oluşturuldu',
      lang === 'de'
        ? 'Teilnahmelink wurde per App & E-Mail an den Klienten übermittelt.'
        : 'Katılım bağlantısı uygulama ve e-posta ile müşteriye iletildi.',
      'web'
    );
  };

  const cancelAppointment = (appointmentId: string, source: 'web' | 'mobile') => {
    const appt = appointments.find((a) => a.id === appointmentId);
    if (!appt || appt.status === 'storniert') return;

    const isFreeRefund = appt.hoursUntilStart >= 24;
    const fee = isFreeRefund ? 0 : 45;

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId ? { ...a, status: 'storniert', cancelFeeCharged: fee } : a
      )
    );

    // Refund package credit if > 24h
    setClients((prev) =>
      prev.map((c) => {
        if (!appt.clientIds.includes(c.id)) return c;
        const updated: ClientCase = {
          ...c,
          packageInfo: {
            ...c.packageInfo,
            usedSessions: isFreeRefund
              ? Math.max(0, c.packageInfo.usedSessions - 1)
              : c.packageInfo.usedSessions,
          },
        };
        return appendAudit(
          updated,
          source === 'mobile' ? `${c.firstName} ${c.lastName}` : 'Dr. Claudia Becker',
          isFreeRefund
            ? `Termin am ${appt.date} fristgerecht storniert — 1 Paketeinheit automatisch erstattet`
            : `Termin am ${appt.date} kurzfristig (<24h) storniert — 45,00 € Stornogebühr berechnet`,
          isFreeRefund
            ? `${appt.date} randevusu süresinde iptal edildi — 1 seans hakkı pakete iade edildi`
            : `${appt.date} randevusu geç (<24s) iptal edildi — 45,00 € iptal ücreti yansıtıldı`,
          source
        );
      })
    );

    pushToast(
      isFreeRefund
        ? lang === 'de'
          ? 'Storniert — Einheit erstattet'
          : 'İptal Edildi — Seans Hakkı İade Edildi'
        : lang === 'de'
        ? 'Kurzfristige Stornierung (45,00 €)'
        : 'Geç İptal — 45,00 € Ücret Hesaplandı',
      isFreeRefund
        ? lang === 'de'
          ? 'Regelkonforme Stornierung (> 24 Std.): Paketkontingent wurde gutgeschrieben.'
          : 'Kurallara uygun iptal (> 24 saat): Paket hakkı otomatik iade edildi.'
        : lang === 'de'
        ? 'Unter 24 Std. vor Beginn: Automatische Stornogebühr von 45,00 € verbucht.'
        : '24 saatten az kaldığı için 45,00 € iptal ücreti otomatik hesaplandı.',
      source
    );
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        viewMode,
        setViewMode,
        activeMobileClientId,
        setActiveMobileClientId,
        selectedWebClientId,
        setSelectedWebClientId,
        staff,
        clients,
        appointments,
        messages,
        aiMessages,
        toasts,
        dismissToast,
        signVollmacht,
        sendAuthorityRequest,
        markAuthorityReceived,
        uploadClientDocument,
        updateDocumentStatus,
        toggleLawFirmAccess,
        toggleDocumentLawFirmShare,
        reassignClient,
        addInternalNote,
        addClientTask,
        toggleTaskComplete,
        updateQuestionnaireAnswer,
        sendChatMessage,
        askAiAssistant,
        bookAppointment,
        confirmAppointment,
        cancelAppointment,
        hasSlotConflict,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
