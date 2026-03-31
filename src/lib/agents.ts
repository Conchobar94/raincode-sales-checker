import type { Answers, AgentResult, CompatStatus } from "./types";

const CRM_NAMES: Record<string, string> = {
  salesforce: "Salesforce", hubspot: "HubSpot", pipedrive: "Pipedrive",
  zoho: "Zoho CRM", freshsales: "Freshsales", close: "Close",
  copper: "Copper", monday: "Monday.com", dynamics: "MS Dynamics 365",
  other_crm: "Custom CRM (API)", none_crm: "No CRM",
};

const PM_NAMES: Record<string, string> = {
  asana: "Asana", jira: "Jira", trello: "Trello", clickup: "ClickUp",
  monday_pm: "Monday.com", notion: "Notion",
};

const VIDEO_NAMES: Record<string, string> = {
  zoom: "Zoom", google_meet: "Google Meet", teams_video: "Microsoft Teams",
  webex: "Webex", other_video: "Other (via dial-in)",
};

function hasCRM(a: Answers) { return a.crm && a.crm !== "none_crm"; }
function hasVideo(a: Answers) { return a.video.length > 0 && !a.video.includes("none_video"); }
function hasComm(a: Answers) { return a.comm.length > 0 && !a.comm.includes("none_comm"); }
function hasPM(a: Answers) { return a.pm.length > 0 && !a.pm.includes("none_pm"); }

export function evaluateAgents(a: Answers): AgentResult[] {
  const results: AgentResult[] = [];

  // Agent 1: Outreach Motor (LinkedIn Prospecting + Cold Email)
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["Signal detection via Clay", "Lead enrichment with Firecrawl", "Personalized email sequences", "CRM logging"];

    if (a.linkedin === "yes" || a.coldEmail === "yes") {
      status = "compatible";
      if (a.linkedin === "yes") { supported.push("LinkedIn (via Clay)"); actions.push("LinkedIn DM sequences"); }
      if (a.coldEmail === "yes") { supported.push(a.email === "google_workspace" ? "Gmail" : a.email === "microsoft_365" ? "Outlook" : "SMTP/IMAP"); }
      if (hasCRM(a)) { supported.push(CRM_NAMES[a.crm!]); actions.push(`Sync leads to ${CRM_NAMES[a.crm!]}`); }
      reason = "Fully compatible. Clay + Firecrawl powers enrichment, Claude generates personalized outreach.";
    } else {
      reason = "Client does not use LinkedIn outreach or cold email. This agent requires at least one outbound channel.";
    }

    results.push({ id: "agent1", name: "Agent 1: Outreach Motor", icon: "1", desc: "Signal detection, Clay enrichment, personalized email sequences, LinkedIn DMs, CRM logging.", status, reason, supported, actions, deps: ["Clay", "Firecrawl", "Claude", "n8n"] });
  }

  // Agent 2: Meeting Prep
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["Calendar-triggered research", "Company & person insights", "AI meeting briefs", "Suggested questions"];

    if (hasVideo(a) && a.email) {
      status = "compatible";
      a.video.forEach(v => { if (VIDEO_NAMES[v]) supported.push(VIDEO_NAMES[v]); });
      if (a.email === "google_workspace") supported.push("Google Calendar");
      if (a.email === "microsoft_365") supported.push("Outlook Calendar");
      if (hasComm(a)) {
        if (a.comm.includes("slack")) actions.push("Deliver briefs to Slack");
        if (a.comm.includes("teams")) actions.push("Deliver briefs to Teams");
      }
      if (hasCRM(a)) actions.push(`Pull deal context from ${CRM_NAMES[a.crm!]}`);
      reason = "Fully compatible. Calendar triggers research, briefs delivered before meetings.";
    } else if (a.email) {
      status = "partial";
      reason = "Calendar detected but no video platform. Can prepare briefs but cannot integrate with meeting recordings.";
      if (a.email === "google_workspace") supported.push("Google Calendar");
      if (a.email === "microsoft_365") supported.push("Outlook Calendar");
    } else {
      reason = "Requires calendar (Google/Outlook) and video meetings for meeting prep automation.";
    }

    results.push({ id: "agent2", name: "Agent 2: Meeting Prep", icon: "2", desc: "Calendar trigger, company research, person insights, meeting briefs, Slack/Teams delivery.", status, reason, supported, actions, deps: ["Firecrawl", "Claude", "n8n"] });
  }

  // Agent 3: Post-Meeting
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["AI transcription", "MEDDICC extraction", "Follow-up draft generation", "Risk alerts"];

    if (hasVideo(a)) {
      status = "compatible";
      a.video.forEach(v => { if (VIDEO_NAMES[v]) supported.push(VIDEO_NAMES[v]); });
      supported.push("Fireflies");
      if (hasCRM(a)) { supported.push(CRM_NAMES[a.crm!]); actions.push(`Auto-update ${CRM_NAMES[a.crm!]} records`); }
      if (hasComm(a)) {
        if (a.comm.includes("slack")) actions.push("Post summaries to Slack");
        if (a.comm.includes("teams")) actions.push("Post summaries to Teams");
      }
      if (hasPM(a)) {
        a.pm.forEach(p => { if (PM_NAMES[p]) actions.push(`Create action items in ${PM_NAMES[p]}`); });
      }
      reason = "Fully compatible. Fireflies transcribes, Claude extracts MEDDICC and generates follow-ups.";
    } else {
      reason = "Requires video meetings (Zoom, Teams, Meet, Webex) for call recording and transcription.";
    }

    results.push({ id: "agent3", name: "Agent 3: Post-Meeting", icon: "3", desc: "Transcription, MEDDICC extraction, follow-up drafts, risk alerts, CRM updates.", status, reason, supported, actions, deps: ["Fireflies", "Claude", "n8n"] });
  }

  // CRM Pipeline Agent
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["Auto-update deal stages", "Contact enrichment via Clay + Firecrawl", "Pipeline health notifications"];

    if (hasCRM(a)) {
      const directCRMs = ["salesforce", "hubspot", "pipedrive", "zoho", "freshsales", "close", "copper", "monday"];
      status = directCRMs.includes(a.crm!) ? "compatible" : "partial";
      supported.push(CRM_NAMES[a.crm!]);
      if (a.comm.includes("slack")) actions.push("Slack alerts on deal changes");
      if (a.comm.includes("teams")) actions.push("Teams alerts on deal changes");
      reason = status === "compatible"
        ? "Native n8n integration available. Full pipeline automation."
        : "Compatible via n8n HTTP/API node. May require custom setup.";
    } else {
      reason = "A CRM system is required. Recommend HubSpot (free tier) or Pipedrive to get started.";
    }

    results.push({ id: "crm_sync", name: "CRM Pipeline Agent", icon: "P", desc: "Automates CRM data entry, deal stage updates, contact enrichment, and pipeline alerts.", status, reason, supported, actions, deps: ["n8n", "Supabase", "Claude"] });
  }

  // Email Triage Agent
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["Priority inbox classification", "AI draft replies", "Follow-up reminders", "Meeting request detection"];

    if (a.email === "google_workspace" || a.email === "microsoft_365") {
      status = "compatible";
      supported.push(a.email === "google_workspace" ? "Gmail" : "Outlook");
      if (a.comm.includes("slack")) actions.push("Slack notifications for urgent emails");
      if (a.comm.includes("teams")) actions.push("Teams notifications for urgent emails");
      reason = `Native integration with ${a.email === "google_workspace" ? "Gmail" : "Outlook"}. Full inbox automation.`;
    } else if (a.email === "other_email") {
      status = "partial";
      supported.push("IMAP/SMTP");
      reason = "Compatible via IMAP/SMTP. Some features may be limited.";
    } else {
      reason = "No email system selected.";
    }

    results.push({ id: "email_auto", name: "Email Triage & Reply Agent", icon: "E", desc: "AI-powered email sorting, priority tagging, draft replies, and follow-up reminders.", status, reason, supported, actions, deps: ["n8n", "Claude", "Supabase"] });
  }

  // Smart Notification Agent
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["AI-ranked priority alerts", "Deal stage change notifications", "Meeting follow-up reminders", "Lead score threshold alerts"];

    if (a.comm.includes("slack") || a.comm.includes("teams")) {
      status = "compatible";
      if (a.comm.includes("slack")) supported.push("Slack");
      if (a.comm.includes("teams")) supported.push("Teams");
      reason = `Full notification hub on ${a.comm.includes("slack") ? "Slack" : "Teams"}. AI-ranked priority alerts.`;
    } else if (hasComm(a)) {
      status = "partial";
      if (a.comm.includes("discord")) supported.push("Discord");
      reason = "Partial support. Best experience is on Slack or Teams.";
    } else {
      reason = "Requires Slack or Teams for notification delivery.";
    }

    results.push({ id: "notification_hub", name: "Smart Notification Agent", icon: "N", desc: "Consolidates alerts from CRM, email, meetings into priority-ranked notifications.", status, reason, supported, actions, deps: ["n8n", "Claude", "Upstash Redis"] });
  }

  // Task & Action Item Agent
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["Extract action items from meetings", "Auto-create tasks with deadlines", "Assign to team members", "Track completion status"];

    if (hasPM(a)) {
      a.pm.forEach(p => { if (PM_NAMES[p]) supported.push(PM_NAMES[p]); });
      if (hasVideo(a)) {
        status = "compatible";
        reason = "Full integration: meeting transcripts + email scanning => auto-created tasks.";
      } else {
        status = "partial";
        reason = "Works with email-based task extraction. Full power requires meeting transcription.";
      }
    } else {
      reason = "No project management tool detected. Requires Asana, Jira, Trello, ClickUp, Monday.com, or Notion.";
    }

    results.push({ id: "task_agent", name: "Task & Action Item Agent", icon: "T", desc: "Extracts action items from meetings/emails, creates tasks, assigns owners.", status, reason, supported, actions, deps: ["Fireflies", "n8n", "Claude"] });
  }

  // Reporting Agent
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["Weekly pipeline summary", "Meeting frequency trends", "Deal velocity metrics", "Team activity scorecards"];

    if (hasCRM(a) && hasVideo(a)) {
      status = "compatible";
      supported.push("Pipeline data", "Meeting analytics");
      reason = "Full reporting: pipeline analytics + meeting intelligence combined.";
    } else if (hasCRM(a)) {
      status = "partial";
      supported.push("Pipeline data");
      reason = "CRM reports available. Add video meetings for meeting analytics.";
    } else if (hasVideo(a)) {
      status = "partial";
      supported.push("Meeting analytics");
      reason = "Meeting analytics available. Add CRM for pipeline reports.";
    } else {
      reason = "Needs at least a CRM or video meetings for meaningful reports.";
    }

    if (a.comm.includes("slack")) actions.push("Auto-post reports to Slack");
    if (a.comm.includes("teams")) actions.push("Auto-post reports to Teams");

    results.push({ id: "reporting", name: "Reporting & Analytics Agent", icon: "R", desc: "Auto-generates pipeline reports, meeting analytics, and activity summaries.", status, reason, supported, actions, deps: ["n8n", "Claude", "Supabase"] });
  }

  // Smart Scheduling Agent
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = ["Auto-suggest meeting times", "Conflict detection", "Follow-up meeting booking", "Timezone-aware scheduling"];

    if (a.email === "google_workspace" || a.email === "microsoft_365") {
      status = "compatible";
      supported.push(a.email === "google_workspace" ? "Google Calendar" : "Outlook Calendar");
      reason = `Full calendar integration with ${a.email === "google_workspace" ? "Google Calendar" : "Outlook Calendar"}.`;
    } else if (a.email) {
      status = "partial";
      supported.push("Calendar (ICS)");
      reason = "Limited calendar access with custom email setup.";
    } else {
      reason = "Requires Google Workspace or Microsoft 365 for calendar access.";
    }

    results.push({ id: "scheduling", name: "Smart Scheduling Agent", icon: "S", desc: "AI-powered meeting scheduling, availability management, and follow-up booking.", status, reason, supported, actions, deps: ["n8n", "Claude", "Supabase"] });
  }

  // Lead Enrichment Agent
  {
    let status: CompatStatus = "compatible";
    let reason = "Fully compatible. Enriched data syncs directly to CRM records.";
    const supported = ["Clay", "Firecrawl"];
    const actions = ["Company firmographic data", "Tech stack detection", "Funding & revenue signals", "Social profile linking", "Decision-maker identification"];

    if (!hasCRM(a)) {
      status = "partial";
      reason = "Works standalone but best with a CRM. Results delivered via email or Slack.";
    } else {
      supported.push(CRM_NAMES[a.crm!]);
    }

    results.push({ id: "lead_enrichment", name: "Lead Enrichment Agent", icon: "L", desc: "Enriches leads with company data, tech stack, funding info via Clay + Firecrawl.", status, reason, supported, actions, deps: ["Clay", "Firecrawl", "n8n", "Claude"] });
  }

  // Sort by compatibility
  const order: Record<CompatStatus, number> = { compatible: 0, partial: 1, "not-compatible": 2 };
  results.sort((a, b) => order[a.status] - order[b.status]);

  return results;
}
