import type { Answers, B2BResult, CompatStatus } from "./types";

const ERP_NAMES: Record<string, string> = {
  visma: "Visma",
  fortnox: "Fortnox",
  microsoft_nav: "MS Dynamics NAV/BC",
  sap: "SAP",
  monitor: "Monitor ERP",
  jeeves: "Jeeves",
  other_erp: "Custom ERP (API)",
  none_erp: "No ERP",
};

function hasERP(a: Answers) {
  return a.erp && a.erp !== "none_erp";
}
function hasCRM(a: Answers) {
  return a.crm && a.crm !== "none_crm";
}
function hasComm(a: Answers) {
  return a.comm.length > 0 && !a.comm.includes("none_comm");
}

export function evaluateB2B(a: Answers): B2BResult[] {
  const results: B2BResult[] = [];

  // Solution 1: Knowledge Base (Tier 1)
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = [
      "Capture expert knowledge via structured interviews",
      "Slack-based team queries",
      "AI-powered knowledge retrieval",
      "Automatic knowledge gap detection",
    ];

    if (
      a.knowledgeRisk === "high" ||
      a.knowledgeRisk === "medium"
    ) {
      if (hasComm(a) && (a.comm.includes("slack") || a.comm.includes("teams"))) {
        status = "compatible";
        if (a.comm.includes("slack")) supported.push("Slack");
        if (a.comm.includes("teams")) supported.push("Microsoft Teams");
        reason =
          "Strong fit. Knowledge risk identified and communication platform available for team queries.";
      } else {
        status = "partial";
        reason =
          "Knowledge risk identified but no Slack/Teams for team queries. Can deliver via web UI instead.";
      }
    } else if (a.knowledgeRisk === "low") {
      status = "partial";
      reason =
        "Low knowledge risk, but can still centralize institutional knowledge for faster onboarding.";
      if (a.comm.includes("slack")) supported.push("Slack");
      if (a.comm.includes("teams")) supported.push("Microsoft Teams");
    } else {
      reason =
        "No knowledge preservation need identified. Revisit if key personnel changes occur.";
    }

    results.push({
      id: "b2b_knowledge",
      name: "Knowledge Base AI",
      icon: "KB",
      tier: "tier1",
      tierLabel: "Tier 1: Quick Win (4-6 weeks)",
      desc: "Captures organizational expertise. Teams query via Slack/Teams to access institutional knowledge.",
      status,
      reason,
      supported,
      actions,
      deps: ["n8n", "Claude Sonnet", "Qdrant", "Slack/Teams API"],
      implFeeRange: [40000, 60000],
      monthlyRange: [5000, 10000],
      annualImpact: "200-500 hours recovered annually",
    });
  }

  // Solution 4: Document Processing (Tier 1)
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = [
      "Invoice data extraction",
      "Timesheet automation",
      "Purchase order processing",
      "Auto-entry into ERP",
    ];

    if (
      a.documentVolume === "high" ||
      a.documentVolume === "medium"
    ) {
      if (hasERP(a)) {
        status = "compatible";
        supported.push(ERP_NAMES[a.erp!]);
        supported.push("Claude Vision");
        actions.push(`Direct ${ERP_NAMES[a.erp!]} data entry`);
        reason =
          a.documentVolume === "high"
            ? "High document volume + ERP available. Maximum ROI — typically saves 300-600 hours/year."
            : "Medium volume + ERP integration. Strong efficiency gains with automated data extraction.";
      } else {
        status = "partial";
        supported.push("Claude Vision");
        reason =
          "Document processing available but no ERP for direct data entry. Can export to CSV/spreadsheets.";
      }
    } else if (a.documentVolume === "low") {
      status = "partial";
      reason =
        "Low document volume. ROI may not justify implementation unless combined with other solutions.";
      if (hasERP(a)) supported.push(ERP_NAMES[a.erp!]);
    } else {
      reason =
        "Client reports mostly digital workflows. Document processing AI not needed.";
    }

    results.push({
      id: "b2b_documents",
      name: "Document Processing AI",
      icon: "DP",
      tier: "tier1",
      tierLabel: "Tier 1: Quick Win (4-6 weeks)",
      desc: "Automates data entry from invoices, timesheets, and POs into ERP systems using Claude Vision.",
      status,
      reason,
      supported,
      actions,
      deps: ["n8n", "Claude Vision", "ERP connectors", "Supabase"],
      implFeeRange: [30000, 50000],
      monthlyRange: [5000, 10000],
      annualImpact: "300-600 hours recovered; reduced data entry errors",
    });
  }

  // Solution 6: System Integration (Tier 1 - Foundation)
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = [
      "Connect disconnected systems",
      "Bi-directional data sync",
      "Eliminate manual data bridging",
      "Foundation for all other B2B solutions",
    ];

    if (a.systemCount === "many") {
      status = "compatible";
      reason =
        "5+ disconnected systems — critical need. Foundation layer enables all other B2B solutions.";
      if (hasERP(a)) {
        supported.push(ERP_NAMES[a.erp!]);
        actions.push(`${ERP_NAMES[a.erp!]} API integration`);
      }
      if (hasCRM(a)) {
        const CRM_NAMES: Record<string, string> = {
          salesforce: "Salesforce", hubspot: "HubSpot", pipedrive: "Pipedrive",
          zoho: "Zoho CRM", freshsales: "Freshsales", close: "Close",
          copper: "Copper", monday: "Monday.com", dynamics: "MS Dynamics 365",
        };
        if (CRM_NAMES[a.crm!]) supported.push(CRM_NAMES[a.crm!]);
      }
    } else if (a.systemCount === "several") {
      status = "compatible";
      reason =
        "3-4 systems with integration gaps. System integration removes manual bridging work.";
      if (hasERP(a)) supported.push(ERP_NAMES[a.erp!]);
    } else if (a.systemCount === "few") {
      status = "partial";
      reason =
        "Mostly consolidated systems. Integration may still help if pain points exist between the two.";
    } else {
      reason = "System count not assessed.";
    }

    results.push({
      id: "b2b_integration",
      name: "System Integration Layer",
      icon: "SI",
      tier: "tier1",
      tierLabel: "Tier 1: Foundation (4-6 weeks)",
      desc: "Connects ERP, CRM, and tools into one orchestration backbone. Foundation for all B2B solutions.",
      status,
      reason,
      supported,
      actions,
      deps: ["n8n", "ERP/CRM APIs", "Supabase", "Custom HTTP nodes"],
      implFeeRange: [25000, 45000],
      monthlyRange: [4000, 8000],
      annualImpact: "Foundation multiplier — reduces manual bridging across all systems",
    });
  }

  // Solution 2: Quote Generator (Tier 2)
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = [
      "Keyword-to-quote generation",
      "Product/service matching from knowledge base",
      "Automated pricing rules",
      "Structured quote document output",
    ];

    if (
      a.quotingProcess === "manual_heavy" ||
      a.quotingProcess === "semi_manual"
    ) {
      if (hasERP(a) || hasCRM(a)) {
        status = "compatible";
        if (hasERP(a)) {
          supported.push(ERP_NAMES[a.erp!]);
          actions.push(`Pull product catalog from ${ERP_NAMES[a.erp!]}`);
        }
        reason =
          a.quotingProcess === "manual_heavy"
            ? "Fully manual quoting — highest ROI. Typically saves 150-350 hours/year."
            : "Semi-manual process with room for significant automation.";
      } else {
        status = "partial";
        reason =
          "Manual quoting detected but no ERP/CRM for product catalog. Can work with uploaded price lists.";
      }
    } else if (a.quotingProcess === "erp_quoting") {
      status = "partial";
      reason =
        "ERP quoting exists. AI can enhance with intelligent product matching and faster generation.";
      if (hasERP(a)) supported.push(ERP_NAMES[a.erp!]);
    } else {
      reason =
        "Quoting already automated. No significant improvement opportunity.";
    }

    results.push({
      id: "b2b_quotes",
      name: "Quote Generator AI",
      icon: "QG",
      tier: "tier2",
      tierLabel: "Tier 2: High Value (6-8 weeks)",
      desc: "Sales inputs keywords → AI retrieves products, applies pricing, generates structured quotes.",
      status,
      reason,
      supported,
      actions,
      deps: ["n8n", "Claude Sonnet", "Qdrant", "ERP connectors", "Supabase"],
      implFeeRange: [50000, 80000],
      monthlyRange: [6000, 12000],
      annualImpact: "150-350 hours recovered; faster quote turnaround",
    });
  }

  // Solution 3: Customer Intelligence / Churn Prevention (Tier 2)
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = [
      "Customer health scoring",
      "At-risk account alerts",
      "Untouched prospect identification",
      "Contract renewal tracking",
    ];

    if (
      a.customerTracking === "none_tracking" ||
      a.customerTracking === "basic"
    ) {
      if (hasCRM(a)) {
        status = "compatible";
        const CRM_NAMES: Record<string, string> = {
          salesforce: "Salesforce", hubspot: "HubSpot", pipedrive: "Pipedrive",
          zoho: "Zoho CRM", freshsales: "Freshsales", close: "Close",
        };
        if (CRM_NAMES[a.crm!]) supported.push(CRM_NAMES[a.crm!]);
        if (a.comm.includes("slack")) {
          supported.push("Slack");
          actions.push("Slack alerts for at-risk accounts");
        }
        if (a.comm.includes("teams")) {
          supported.push("Teams");
          actions.push("Teams alerts for at-risk accounts");
        }
        reason =
          a.customerTracking === "none_tracking"
            ? "No customer tracking — highest impact. Typically uncovers 50-200K EUR in untapped revenue."
            : "Basic CRM only. AI adds health scoring, churn prediction, and proactive alerts.";
      } else {
        status = "partial";
        reason =
          "No CRM for customer data. Can work with exported customer lists but best with CRM integration.";
      }
    } else if (a.customerTracking === "some") {
      status = "partial";
      if (hasCRM(a)) supported.push("CRM");
      reason =
        "Some monitoring exists. AI can automate and enhance with predictive scoring.";
    } else {
      reason =
        "Full health scoring already in place. Limited improvement opportunity.";
    }

    results.push({
      id: "b2b_churn",
      name: "Customer Intelligence AI",
      icon: "CI",
      tier: "tier2",
      tierLabel: "Tier 2: High Value (6-8 weeks)",
      desc: "Monitors account health, flags churn risk, identifies untouched prospects for proactive outreach.",
      status,
      reason,
      supported,
      actions,
      deps: ["n8n", "Claude Haiku", "CRM API", "Supabase", "Slack/Teams"],
      implFeeRange: [35000, 55000],
      monthlyRange: [8000, 15000],
      annualImpact: "EUR 50,000-200,000 new revenue potential",
    });
  }

  // Solution 5: Handover Automation (Tier 2)
  {
    let status: CompatStatus = "not-compatible";
    let reason = "";
    const supported: string[] = [];
    const actions = [
      "Auto-compile deal information on close",
      "Deliver complete handover packages",
      "Track handover completion",
      "Reduce rework from missing info",
    ];

    if (a.handoverProcess === "broken" || a.handoverProcess === "manual") {
      if (hasCRM(a) || hasComm(a)) {
        status = "compatible";
        if (hasCRM(a)) {
          const CRM_NAMES: Record<string, string> = {
            salesforce: "Salesforce", hubspot: "HubSpot", pipedrive: "Pipedrive",
          };
          if (CRM_NAMES[a.crm!]) supported.push(CRM_NAMES[a.crm!]);
        }
        if (a.comm.includes("slack")) supported.push("Slack");
        if (a.comm.includes("teams")) supported.push("Teams");
        const pmNames: Record<string, string> = {
          asana: "Asana", jira: "Jira", trello: "Trello", clickup: "ClickUp",
          monday_pm: "Monday.com", notion: "Notion",
        };
        a.pm.filter((p) => !p.startsWith("none")).forEach((p) => {
          if (pmNames[p]) {
            supported.push(pmNames[p]);
            actions.push(`Create tasks in ${pmNames[p]}`);
          }
        });
        reason =
          a.handoverProcess === "broken"
            ? "Broken handover process — critical need. Typically saves 100-300 hours/year + reduces significant risk."
            : "Manual handovers with gaps. Automation ensures completeness every time.";
      } else {
        status = "partial";
        reason =
          "Handover issues identified but limited tools for delivery. Can work with email-based handover.";
      }
    } else if (a.handoverProcess === "structured") {
      status = "partial";
      reason =
        "Structured process exists. AI can enforce compliance and auto-populate from CRM/ERP data.";
    } else {
      reason = "Handovers already automated. No significant improvement needed.";
    }

    results.push({
      id: "b2b_handover",
      name: "Handover Automation AI",
      icon: "HA",
      tier: "tier2",
      tierLabel: "Tier 2: High Value (6-8 weeks)",
      desc: "Auto-compiles deal info on close, delivers complete handover packages to operations/delivery.",
      status,
      reason,
      supported,
      actions,
      deps: ["n8n", "Claude Sonnet", "CRM API", "Slack", "PM tools"],
      implFeeRange: [45000, 70000],
      monthlyRange: [6000, 12000],
      annualImpact: "100-300 hours recovered + significant risk reduction",
    });
  }

  // Sort: compatible first, then partial, then not-compatible; within that, tier1 before tier2
  const statusOrder: Record<CompatStatus, number> = {
    compatible: 0,
    partial: 1,
    "not-compatible": 2,
  };
  const tierOrder: Record<string, number> = { tier1: 0, tier2: 1 };
  results.sort(
    (a, b) =>
      statusOrder[a.status] - statusOrder[b.status] ||
      tierOrder[a.tier] - tierOrder[b.tier]
  );

  return results;
}
