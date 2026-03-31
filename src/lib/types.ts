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
