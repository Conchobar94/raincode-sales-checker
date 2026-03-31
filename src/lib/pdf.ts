import jsPDF from "jspdf";
import type { AgentResult, Answers, B2BResult } from "./types";
import {
  CRM_OPTIONS,
  COMM_OPTIONS,
  VIDEO_OPTIONS,
  EMAIL_OPTIONS,
  PM_OPTIONS,
  STORAGE_OPTIONS,
  ERP_OPTIONS,
} from "./types";
import type { PricingResult } from "./pricing";
import type { B2BPricingResult } from "./b2b-pricing";

const BLUE = [56, 122, 195] as const; // #387ac3
const DARK = [7, 7, 9] as const;
const WHITE = [255, 255, 255] as const;
const MUTED = [160, 160, 167] as const;
const GREEN = [52, 211, 153] as const;
const YELLOW = [250, 204, 21] as const;

function sek(n: number): string {
  return n.toLocaleString("sv-SE") + " kr";
}

function lookupLabel(
  options: readonly { value: string; label: string }[],
  value: string
): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export function generatePDF(
  answers: Answers,
  selectedAgents: AgentResult[],
  pricing: PricingResult | null,
  selectedB2B: B2BResult[] = [],
  b2bPricing: B2BPricingResult | null = null,
  grandTotalMonthly: number = 0,
  grandTotalImpl: number = 0
) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentW = pageW - margin * 2;
  let y = 0;

  function checkPage(needed: number) {
    if (y + needed > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
  }

  // ─── Header ───
  doc.setFillColor(...DARK);
  doc.rect(0, 0, pageW, 52, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...WHITE);
  doc.text("RAINCODE", pageW / 2, 22, { align: "center" });

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...MUTED);
  doc.text("Automation Compatibility Report", pageW / 2, 32, {
    align: "center",
  });

  doc.setFontSize(8);
  doc.text(
    `Generated ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`,
    pageW / 2,
    42,
    { align: "center" }
  );

  y = 62;

  // ─── Client Tech Stack ───
  doc.setFillColor(30, 30, 34);
  doc.roundedRect(margin, y, contentW, 8, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...WHITE);
  doc.text("CLIENT TECH STACK", margin + 4, y + 5.5);
  y += 14;

  const stackItems: { category: string; value: string }[] = [];

  if (answers.crm && answers.crm !== "none_crm") {
    stackItems.push({
      category: "CRM",
      value: lookupLabel(CRM_OPTIONS, answers.crm),
    });
  }

  if (answers.erp && answers.erp !== "none_erp") {
    stackItems.push({
      category: "ERP",
      value: lookupLabel(ERP_OPTIONS, answers.erp),
    });
  }

  if (answers.email) {
    stackItems.push({
      category: "Email & Calendar",
      value: lookupLabel(EMAIL_OPTIONS, answers.email),
    });
  }

  const comms = answers.comm
    .filter((c) => !c.startsWith("none"))
    .map((c) => lookupLabel(COMM_OPTIONS, c));
  if (comms.length > 0) {
    stackItems.push({ category: "Communication", value: comms.join(", ") });
  }

  const videos = answers.video
    .filter((v) => !v.startsWith("none"))
    .map((v) => lookupLabel(VIDEO_OPTIONS, v));
  if (videos.length > 0) {
    stackItems.push({ category: "Video", value: videos.join(", ") });
  }

  if (answers.linkedin === "yes") {
    stackItems.push({ category: "LinkedIn", value: "Active (Outreach)" });
  }
  if (answers.coldEmail === "yes") {
    stackItems.push({ category: "Cold Email", value: "Active" });
  }

  const pms = answers.pm
    .filter((p) => !p.startsWith("none"))
    .map((p) => lookupLabel(PM_OPTIONS, p));
  if (pms.length > 0) {
    stackItems.push({ category: "Project Mgmt", value: pms.join(", ") });
  }

  const storage = answers.storage
    .filter((s) => !s.startsWith("none"))
    .map((s) => lookupLabel(STORAGE_OPTIONS, s));
  if (storage.length > 0) {
    stackItems.push({ category: "Storage", value: storage.join(", ") });
  }

  stackItems.push({ category: "Team Size", value: answers.teamSize ?? "N/A" });
  stackItems.push({
    category: "Sales Reps",
    value: String(answers.salesReps),
  });

  doc.setFontSize(9);
  const colW = contentW / 2;

  for (let i = 0; i < stackItems.length; i++) {
    const col = i % 2;
    if (col === 0) checkPage(8);
    const x = margin + col * colW;

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...MUTED);
    doc.text(stackItems[i].category + ":", x, y);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...WHITE);
    const labelW = doc.getTextWidth(stackItems[i].category + ": ");
    doc.text(stackItems[i].value, x + labelW, y);

    if (col === 1 || i === stackItems.length - 1) y += 7;
  }

  y += 6;

  // ─── Selected AI Agents ───
  checkPage(20);
  doc.setFillColor(30, 30, 34);
  doc.roundedRect(margin, y, contentW, 8, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...WHITE);
  doc.text(
    `SELECTED AI AGENTS (${selectedAgents.length})`,
    margin + 4,
    y + 5.5
  );
  y += 14;

  for (const agent of selectedAgents) {
    checkPage(28);

    const statusColor =
      agent.status === "compatible"
        ? GREEN
        : agent.status === "partial"
          ? YELLOW
          : [239, 68, 68];

    // Agent card background
    doc.setFillColor(22, 22, 26);
    doc.roundedRect(margin, y, contentW, 22, 2, 2, "F");

    // Status bar
    doc.setFillColor(...(statusColor as [number, number, number]));
    doc.rect(margin, y, 2, 22, "F");

    // Agent name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...WHITE);
    doc.text(agent.name, margin + 6, y + 6);

    // Status badge
    doc.setFontSize(7);
    doc.setTextColor(...(statusColor as [number, number, number]));
    const statusLabel =
      agent.status === "compatible"
        ? "COMPATIBLE"
        : agent.status === "partial"
          ? "PARTIAL"
          : "NOT COMPATIBLE";
    doc.text(statusLabel, margin + contentW - 4, y + 6, { align: "right" });

    // Description
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    const descLines = doc.splitTextToSize(agent.desc, contentW - 12);
    doc.text(descLines[0], margin + 6, y + 12);

    // Connected services
    if (agent.supported.length > 0) {
      doc.setTextColor(140, 140, 147);
      doc.text(
        "Connects: " + agent.supported.join(", "),
        margin + 6,
        y + 17.5
      );
    }

    y += 26;
  }

  y += 4;

  // ─── Pricing Summary ───
  if (pricing) {
    checkPage(50);
    doc.setFillColor(...(BLUE as unknown as [number, number, number]));
    doc.roundedRect(margin, y, contentW, 8, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...WHITE);
    doc.text("PRICING SUMMARY (SEK)", margin + 4, y + 5.5);
    y += 14;

    doc.setFontSize(9);

    const rows: { label: string; price: string; detail?: string }[] = [];

    if (pricing.agent1) {
      rows.push({
        label: "Agent 1: Outreach Motor",
        price: sek(pricing.agent1.totalMonthly) + "/mo",
        detail: pricing.agent1.included,
      });
    }
    if (pricing.agent2) {
      rows.push({
        label: "Agent 2: Meeting Prep",
        price: sek(pricing.agent2.totalMonthly) + "/mo",
        detail: pricing.agent2.included,
      });
    }
    if (pricing.agent3) {
      rows.push({
        label: "Agent 3: Post-Meeting",
        price: sek(pricing.agent3.totalMonthly) + "/mo",
        detail: pricing.agent3.included,
      });
    }

    for (const row of rows) {
      checkPage(12);
      doc.setFillColor(22, 22, 26);
      doc.roundedRect(margin, y, contentW, 10, 1, 1, "F");

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...WHITE);
      doc.text(row.label, margin + 4, y + 4.5);

      if (row.detail) {
        doc.setFontSize(7);
        doc.setTextColor(...MUTED);
        doc.text(row.detail, margin + 4, y + 8);
        doc.setFontSize(9);
      }

      doc.setFont("helvetica", "bold");
      doc.setTextColor(...WHITE);
      doc.text(row.price, margin + contentW - 4, y + 5.5, { align: "right" });

      y += 13;
    }

    // Totals
    checkPage(30);
    y += 2;
    doc.setDrawColor(60, 60, 65);
    doc.line(margin, y, margin + contentW, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text("Individual total", margin + 4, y);
    doc.setTextColor(...WHITE);
    doc.text(sek(pricing.totalMonthlyIndividual) + "/mo", margin + contentW - 4, y, {
      align: "right",
    });
    y += 6;

    if (pricing.fullSuite) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...GREEN);
      doc.text(
        `Full Suite Bundle (-${pricing.fullSuite.savingsPercent}%)`,
        margin + 4,
        y
      );
      doc.text(
        sek(pricing.fullSuite.monthlyRetainer) + "/mo",
        margin + contentW - 4,
        y,
        { align: "right" }
      );
      y += 5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text("You save " + sek(pricing.fullSuite.savings) + "/mo", margin + 4, y);
      y += 6;
    }

    doc.setDrawColor(60, 60, 65);
    doc.line(margin, y, margin + contentW, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text("Implementation fee (one-time)", margin + 4, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...WHITE);
    doc.text(sek(pricing.implementationFee), margin + contentW - 4, y, {
      align: "right",
    });
    y += 10;

    // Grand total
    checkPage(16);
    doc.setFillColor(...(BLUE as unknown as [number, number, number]));
    doc.roundedRect(margin, y, contentW, 12, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...WHITE);
    doc.text("MONTHLY TOTAL", margin + 4, y + 8);
    doc.text(
      sek(pricing.totalMonthlyBundle) + "/mo",
      margin + contentW - 4,
      y + 8,
      { align: "right" }
    );
  }

  // ─── B2B Solutions ───
  if (selectedB2B.length > 0) {
    y += 4;
    checkPage(20);
    doc.setFillColor(30, 30, 34);
    doc.roundedRect(margin, y, contentW, 8, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...WHITE);
    doc.text(
      `B2B AI SOLUTIONS (${selectedB2B.length})`,
      margin + 4,
      y + 5.5
    );
    y += 14;

    for (const sol of selectedB2B) {
      checkPage(28);

      const statusColor =
        sol.status === "compatible"
          ? GREEN
          : sol.status === "partial"
            ? YELLOW
            : [239, 68, 68];

      doc.setFillColor(22, 22, 26);
      doc.roundedRect(margin, y, contentW, 22, 2, 2, "F");
      doc.setFillColor(...(statusColor as [number, number, number]));
      doc.rect(margin, y, 2, 22, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...WHITE);
      doc.text(sol.name, margin + 6, y + 6);

      doc.setFontSize(7);
      doc.setTextColor(...MUTED);
      doc.text(sol.tierLabel, margin + contentW - 4, y + 6, { align: "right" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      const descLines = doc.splitTextToSize(sol.desc, contentW - 12);
      doc.text(descLines[0], margin + 6, y + 12);

      doc.text(
        `Impact: ${sol.annualImpact}`,
        margin + 6,
        y + 17.5
      );

      y += 26;
    }
  }

  // ─── B2B Pricing ───
  if (b2bPricing && b2bPricing.solutions.length > 0) {
    y += 4;
    checkPage(50);
    doc.setFillColor(...(BLUE as unknown as [number, number, number]));
    doc.roundedRect(margin, y, contentW, 8, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...WHITE);
    doc.text("B2B SOLUTION PRICING (SEK)", margin + 4, y + 5.5);
    y += 14;

    for (const row of b2bPricing.solutions) {
      checkPage(12);
      doc.setFillColor(22, 22, 26);
      doc.roundedRect(margin, y, contentW, 10, 1, 1, "F");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...WHITE);
      doc.text(row.name, margin + 4, y + 4.5);

      doc.setFontSize(7);
      doc.setTextColor(...MUTED);
      doc.text(`Impl: ${sek(row.implFee)}`, margin + 4, y + 8);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(...WHITE);
      doc.text(sek(row.monthlyRetainer) + "/mo", margin + contentW - 4, y + 5.5, { align: "right" });

      y += 13;
    }

    if (b2bPricing.discountPercent > 0) {
      checkPage(10);
      y += 2;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(...GREEN);
      doc.text(`Discount (-${b2bPricing.discountPercent}%)`, margin + 4, y);
      doc.text(`-${sek(b2bPricing.bundleDiscount)}`, margin + contentW - 4, y, { align: "right" });
      y += 6;
    }
  }

  // ─── Grand Total ───
  if (grandTotalMonthly > 0) {
    y += 6;
    checkPage(20);
    doc.setFillColor(...(BLUE as unknown as [number, number, number]));
    doc.roundedRect(margin, y, contentW, 18, 2, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...WHITE);
    doc.text("TOTAL MONTHLY", margin + 4, y + 7);
    doc.text(sek(grandTotalMonthly) + "/mo", margin + contentW - 4, y + 7, { align: "right" });

    doc.setFontSize(9);
    doc.setTextColor(200, 200, 210);
    doc.text("TOTAL IMPLEMENTATION", margin + 4, y + 14);
    doc.text(sek(grandTotalImpl), margin + contentW - 4, y + 14, { align: "right" });
  }

  // ─── Footer ───
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFontSize(7);
  doc.setTextColor(...MUTED);
  doc.text(
    "Raincode AB | raincode.tech | This is an estimate. Final pricing may vary.",
    pageW / 2,
    pageH - 8,
    { align: "center" }
  );

  doc.save("Raincode_Quotation.pdf");
}
