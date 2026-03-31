export interface Answers {
  crm: string | null;
  comm: string[];
  video: string[];
  email: string | null;
  linkedin: string | null;
  coldEmail: string | null;
  pm: string[];
  storage: string[];
  teamSize: string | null;
  priority: string[];
  salesReps: number;
  meetingsPerMonth: number;
  transcriptsPerMonth: number;
  // B2B questions
  erp: string | null;
  knowledgeRisk: string | null;
  quotingProcess: string | null;
  quotesPerMonth: number;
  customerTracking: string | null;
  activeAccounts: number;
  documentVolume: string | null;
  docsPerMonth: number;
  handoverProcess: string | null;
  systemCount: string | null;
  b2bPriority: string[];
}

export const DEFAULT_ANSWERS: Answers = {
  crm: null,
  comm: [],
  video: [],
  email: null,
  linkedin: null,
  coldEmail: null,
  pm: [],
  storage: [],
  teamSize: null,
  priority: [],
  salesReps: 3,
  meetingsPerMonth: 60,
  transcriptsPerMonth: 60,
  erp: null,
  knowledgeRisk: null,
  quotingProcess: null,
  quotesPerMonth: 30,
  customerTracking: null,
  activeAccounts: 50,
  documentVolume: null,
  docsPerMonth: 200,
  handoverProcess: null,
  systemCount: null,
  b2bPriority: [],
};

export type CompatStatus = "compatible" | "partial" | "not-compatible";

export interface AgentResult {
  id: string;
  name: string;
  icon: string;
  desc: string;
  status: CompatStatus;
  reason: string;
  supported: string[];
  actions: string[];
  deps: string[];
}

export const CRM_OPTIONS = [
  { value: "salesforce", label: "Salesforce" },
  { value: "hubspot", label: "HubSpot" },
  { value: "pipedrive", label: "Pipedrive" },
  { value: "zoho", label: "Zoho CRM" },
  { value: "freshsales", label: "Freshsales" },
  { value: "close", label: "Close" },
  { value: "copper", label: "Copper" },
  { value: "monday", label: "Monday.com" },
  { value: "dynamics", label: "MS Dynamics 365" },
  { value: "other_crm", label: "Other", desc: "Has REST API" },
  { value: "none_crm", label: "No CRM", desc: "Not using one yet" },
] as const;

export const COMM_OPTIONS = [
  { value: "slack", label: "Slack" },
  { value: "teams", label: "Microsoft Teams" },
  { value: "google_chat", label: "Google Chat" },
  { value: "discord", label: "Discord" },
  { value: "whatsapp", label: "WhatsApp Business" },
  { value: "none_comm", label: "None / Email Only" },
] as const;

export const VIDEO_OPTIONS = [
  { value: "zoom", label: "Zoom" },
  { value: "google_meet", label: "Google Meet" },
  { value: "teams_video", label: "Microsoft Teams" },
  { value: "webex", label: "Webex" },
  { value: "other_video", label: "Other", desc: "Dialpad, RingCentral, etc." },
  { value: "none_video", label: "No Video Meetings" },
] as const;

export const EMAIL_OPTIONS = [
  { value: "google_workspace", label: "Google Workspace", desc: "Gmail + Google Calendar" },
  { value: "microsoft_365", label: "Microsoft 365", desc: "Outlook + Outlook Calendar" },
  { value: "other_email", label: "Other / Custom", desc: "IMAP/SMTP compatible" },
] as const;

export const PM_OPTIONS = [
  { value: "asana", label: "Asana" },
  { value: "jira", label: "Jira" },
  { value: "trello", label: "Trello" },
  { value: "clickup", label: "ClickUp" },
  { value: "monday_pm", label: "Monday.com" },
  { value: "notion", label: "Notion" },
  { value: "none_pm", label: "None" },
] as const;

export const STORAGE_OPTIONS = [
  { value: "gdrive", label: "Google Drive" },
  { value: "onedrive", label: "OneDrive / SharePoint" },
  { value: "dropbox", label: "Dropbox" },
  { value: "confluence", label: "Confluence" },
  { value: "none_storage", label: "None / Other" },
] as const;

export const PRIORITY_OPTIONS = [
  { value: "lead_gen", label: "Lead Generation" },
  { value: "meeting_intel", label: "Meeting Intelligence" },
  { value: "pipeline", label: "Pipeline Management" },
  { value: "email_auto", label: "Email Automation" },
  { value: "task_auto", label: "Task Automation" },
  { value: "reporting", label: "Reporting & Analytics" },
] as const;

export const ERP_OPTIONS = [
  { value: "visma", label: "Visma" },
  { value: "fortnox", label: "Fortnox" },
  { value: "microsoft_nav", label: "MS Dynamics NAV/BC" },
  { value: "sap", label: "SAP" },
  { value: "monitor", label: "Monitor ERP" },
  { value: "jeeves", label: "Jeeves" },
  { value: "other_erp", label: "Other ERP", desc: "Has API access" },
  { value: "none_erp", label: "No ERP" },
] as const;

export const KNOWLEDGE_RISK_OPTIONS = [
  { value: "high", label: "High Risk", desc: "Key people retiring/leaving within 12 months" },
  { value: "medium", label: "Medium Risk", desc: "Knowledge concentrated in few people" },
  { value: "low", label: "Low Risk", desc: "Well-documented processes" },
  { value: "none", label: "Not a Concern" },
] as const;

export const QUOTING_OPTIONS = [
  { value: "manual_heavy", label: "Fully Manual", desc: "Excel/Word, 30+ min per quote" },
  { value: "semi_manual", label: "Semi-Manual", desc: "Some templates, still slow" },
  { value: "erp_quoting", label: "ERP-Based", desc: "Quotes generated from ERP" },
  { value: "automated", label: "Already Automated" },
] as const;

export const CUSTOMER_TRACKING_OPTIONS = [
  { value: "none_tracking", label: "No Tracking", desc: "Reactive; no health monitoring" },
  { value: "basic", label: "Basic CRM Only", desc: "Contact info but no health scores" },
  { value: "some", label: "Some Monitoring", desc: "Manual check-ins, no automation" },
  { value: "full", label: "Full Health Scoring", desc: "Automated churn prevention" },
] as const;

export const DOCUMENT_VOLUME_OPTIONS = [
  { value: "high", label: "High Volume", desc: "200+ docs/month (invoices, timesheets, POs)" },
  { value: "medium", label: "Medium Volume", desc: "50-200 docs/month" },
  { value: "low", label: "Low Volume", desc: "Under 50 docs/month" },
  { value: "none_docs", label: "Mostly Digital", desc: "No significant paper/PDF processing" },
] as const;

export const HANDOVER_OPTIONS = [
  { value: "broken", label: "Broken Process", desc: "Info regularly lost between teams" },
  { value: "manual", label: "Manual Handover", desc: "Email/meeting-based, sometimes incomplete" },
  { value: "structured", label: "Structured", desc: "Checklist exists but not enforced" },
  { value: "automated", label: "Already Automated" },
] as const;

export const SYSTEM_COUNT_OPTIONS = [
  { value: "many", label: "5+ Systems", desc: "Highly fragmented, lots of manual bridging" },
  { value: "several", label: "3-4 Systems", desc: "Some integration gaps" },
  { value: "few", label: "1-2 Systems", desc: "Mostly consolidated" },
] as const;

export const B2B_PRIORITY_OPTIONS = [
  { value: "knowledge", label: "Knowledge Preservation" },
  { value: "quoting", label: "Quote Automation" },
  { value: "churn", label: "Customer Intelligence" },
  { value: "doc_processing", label: "Document Processing" },
  { value: "handover", label: "Handover Automation" },
  { value: "integration", label: "System Integration" },
] as const;

export interface B2BResult {
  id: string;
  name: string;
  icon: string;
  tier: "tier1" | "tier2";
  tierLabel: string;
  desc: string;
  status: CompatStatus;
  reason: string;
  supported: string[];
  actions: string[];
  deps: string[];
  implFeeRange: [number, number];
  monthlyRange: [number, number];
  annualImpact: string;
}
