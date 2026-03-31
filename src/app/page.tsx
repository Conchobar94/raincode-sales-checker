"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Answers,
  DEFAULT_ANSWERS,
  CRM_OPTIONS,
  COMM_OPTIONS,
  VIDEO_OPTIONS,
  EMAIL_OPTIONS,
  PM_OPTIONS,
  STORAGE_OPTIONS,
  PRIORITY_OPTIONS,
  ERP_OPTIONS,
  KNOWLEDGE_RISK_OPTIONS,
  QUOTING_OPTIONS,
  CUSTOMER_TRACKING_OPTIONS,
  DOCUMENT_VOLUME_OPTIONS,
  HANDOVER_OPTIONS,
  SYSTEM_COUNT_OPTIONS,
  B2B_PRIORITY_OPTIONS,
} from "@/lib/types";
import type { CompatStatus, AgentResult, B2BResult } from "@/lib/types";
import { evaluateAgents } from "@/lib/agents";
import { evaluateB2B } from "@/lib/b2b-agents";
import { calculateFullPricing } from "@/lib/pricing";
import { calculateB2BPricing } from "@/lib/b2b-pricing";
import { generatePDF } from "@/lib/pdf";

const TOTAL_STEPS = 12;

function OptionButton({
  label,
  desc,
  selected,
  onClick,
}: {
  label: string;
  desc?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative rounded-xl border p-3 text-left transition-all ${
        selected
          ? "border-primary bg-primary/10"
          : "border-border bg-background hover:border-primary/50 hover:bg-primary/5"
      }`}
    >
      {selected && (
        <span className="absolute right-2.5 top-2.5 text-sm font-bold text-primary">
          &#10003;
        </span>
      )}
      <span className="block text-sm font-medium">{label}</span>
      {desc && (
        <span className="block text-xs text-muted-foreground mt-0.5">
          {desc}
        </span>
      )}
    </button>
  );
}

function NumberInput({
  label,
  hint,
  value,
  onChange,
  min,
  max,
  step,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>
      <p className="text-xs text-muted-foreground">{hint}</p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - step))}
          className="h-10 w-10 rounded-lg border border-border bg-background text-lg font-medium hover:bg-primary/10 transition-colors"
        >
          -
        </button>
        <input
          type="number"
          value={value}
          onChange={(e) => {
            const n = parseInt(e.target.value);
            if (!isNaN(n) && n >= min && n <= max) onChange(n);
          }}
          min={min}
          max={max}
          className="h-10 w-24 rounded-lg border border-border bg-background px-3 text-center text-sm font-medium focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + step))}
          className="h-10 w-10 rounded-lg border border-border bg-background text-lg font-medium hover:bg-primary/10 transition-colors"
        >
          +
        </button>
      </div>
    </div>
  );
}

function sek(n: number): string {
  return n.toLocaleString("sv-SE") + " kr";
}

function StatusBadge({ status }: { status: CompatStatus }) {
  const map = {
    compatible: { label: "Compatible", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    partial: { label: "Partial", cls: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30" },
    "not-compatible": { label: "Not Compatible", cls: "bg-red-500/15 text-red-400 border-red-500/30" },
  };
  const { label, cls } = map[status];
  return <Badge variant="outline" className={`${cls} text-xs font-medium`}>{label}</Badge>;
}

function StepCard({
  title,
  stepNum,
  children,
}: {
  title: string;
  stepNum: number;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="bg-primary text-primary-foreground rounded-t-xl py-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
            {stepNum}
          </span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">{children}</CardContent>
    </Card>
  );
}

function Question({ label, hint }: { label: string; hint: string }) {
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function NavButtons({
  canNext,
  onBack,
  onNext,
  nextLabel,
}: {
  canNext: boolean;
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  return (
    <div className="flex justify-between pt-2">
      {onBack ? (
        <Button variant="outline" size="sm" onClick={onBack}>Back</Button>
      ) : (
        <div />
      )}
      <Button size="sm" onClick={onNext} disabled={!canNext}>
        {nextLabel ?? "Next"}
      </Button>
    </div>
  );
}

function SummaryCard({ num, label, color }: { num: number; label: string; color: string }) {
  return (
    <Card>
      <CardContent className="pt-5 pb-4 text-center">
        <div className={`text-2xl font-semibold ${color}`}>{num}</div>
        <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">{label}</div>
      </CardContent>
    </Card>
  );
}

function PricingRow({ label, price, detail, overage }: { label: string; price: number; detail: string; overage: string | null }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border/50 bg-card p-3">
      <div className="space-y-0.5">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
        {overage && <p className="text-xs text-yellow-400">{overage}</p>}
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-semibold">{sek(price)}</p>
        <p className="text-xs text-muted-foreground">/mo</p>
      </div>
    </div>
  );
}

function AgentSection({ title, color, agents, expanded, onToggle, selectedIds, onSelect }: {
  title: string; color: string; agents: AgentResult[]; expanded: string | null; onToggle: (id: string | null) => void;
  selectedIds: Set<string>; onSelect: (id: string) => void;
}) {
  return (
    <div>
      <h3 className={`text-xs font-medium uppercase tracking-wider ${color} mb-3 pb-2 border-b border-border`}>{title}</h3>
      <div className="space-y-3">
        {agents.map((agent) => {
          const borderColor = agent.status === "compatible" ? "border-l-emerald-500" : agent.status === "partial" ? "border-l-yellow-500" : "border-l-red-500";
          const iconBg = agent.status === "compatible" ? "bg-emerald-500/15 text-emerald-400" : agent.status === "partial" ? "bg-yellow-500/15 text-yellow-400" : "bg-red-500/15 text-red-400";
          const isOpen = expanded === agent.id;
          const isSelected = selectedIds.has(agent.id);
          return (
            <Card key={agent.id} className={`border-l-4 ${borderColor} ${isSelected ? "ring-1 ring-primary/50" : ""}`}>
              <CardContent className="pt-4 pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onSelect(agent.id); }}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-all ${
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : iconBg
                      }`}
                    >
                      {isSelected ? "\u2713" : agent.icon}
                    </button>
                    <div className="cursor-pointer" onClick={() => onToggle(isOpen ? null : agent.id)}>
                      <p className="text-sm font-medium">{agent.name}</p>
                      <p className="text-xs text-muted-foreground">{agent.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={agent.status} />
                    <span className={`text-xs text-muted-foreground transition-transform duration-200 cursor-pointer ${isOpen ? "rotate-180" : ""}`} onClick={() => onToggle(isOpen ? null : agent.id)}>&#9660;</span>
                  </div>
                </div>
                {isOpen && (
                  <div className="mt-4 border-t border-border pt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      {agent.supported.length > 0 && (
                        <div className="rounded-lg bg-primary/5 p-3">
                          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">Connected Services</p>
                          <ul className="space-y-0.5">{agent.supported.map((s, i) => <li key={i} className="text-xs">&#8226; {s}</li>)}</ul>
                        </div>
                      )}
                      <div className="rounded-lg bg-emerald-500/5 p-3">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">What It Does</p>
                        <ul className="space-y-0.5">{agent.actions.map((a, i) => <li key={i} className="text-xs">&#8226; {a}</li>)}</ul>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground"><strong>Powered by:</strong> {agent.deps.join(" + ")}</p>
                    <div className="rounded-lg bg-primary/8 border-l-2 border-primary p-3">
                      <p className="text-xs font-medium mb-0.5">Sales Talking Point</p>
                      <p className="text-xs text-muted-foreground">{agent.reason}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function B2BSection({ title, color, solutions, expanded, onToggle, selectedIds, onSelect }: {
  title: string; color: string; solutions: B2BResult[]; expanded: string | null; onToggle: (id: string | null) => void;
  selectedIds: Set<string>; onSelect: (id: string) => void;
}) {
  return (
    <div>
      <h3 className={`text-xs font-medium uppercase tracking-wider ${color} mb-3 pb-2 border-b border-border`}>{title}</h3>
      <div className="space-y-3">
        {solutions.map((sol) => {
          const borderColor = sol.status === "compatible" ? "border-l-emerald-500" : sol.status === "partial" ? "border-l-yellow-500" : "border-l-red-500";
          const iconBg = sol.status === "compatible" ? "bg-emerald-500/15 text-emerald-400" : sol.status === "partial" ? "bg-yellow-500/15 text-yellow-400" : "bg-red-500/15 text-red-400";
          const isOpen = expanded === sol.id;
          const isSelected = selectedIds.has(sol.id);
          return (
            <Card key={sol.id} className={`border-l-4 ${borderColor} ${isSelected ? "ring-1 ring-primary/50" : ""}`}>
              <CardContent className="pt-4 pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onSelect(sol.id); }}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                        isSelected ? "bg-primary text-primary-foreground" : iconBg
                      }`}
                    >
                      {isSelected ? "\u2713" : sol.icon}
                    </button>
                    <div className="cursor-pointer" onClick={() => onToggle(isOpen ? null : sol.id)}>
                      <p className="text-sm font-medium">{sol.name}</p>
                      <p className="text-xs text-muted-foreground">{sol.desc}</p>
                      <Badge variant="outline" className="text-[10px] mt-1 text-muted-foreground">{sol.tierLabel}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={sol.status} />
                    <span className={`text-xs text-muted-foreground transition-transform duration-200 cursor-pointer ${isOpen ? "rotate-180" : ""}`} onClick={() => onToggle(isOpen ? null : sol.id)}>&#9660;</span>
                  </div>
                </div>
                {isOpen && (
                  <div className="mt-4 border-t border-border pt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      {sol.supported.length > 0 && (
                        <div className="rounded-lg bg-primary/5 p-3">
                          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">Connected Services</p>
                          <ul className="space-y-0.5">{sol.supported.map((s, i) => <li key={i} className="text-xs">&#8226; {s}</li>)}</ul>
                        </div>
                      )}
                      <div className="rounded-lg bg-emerald-500/5 p-3">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">What It Does</p>
                        <ul className="space-y-0.5">{sol.actions.map((a, i) => <li key={i} className="text-xs">&#8226; {a}</li>)}</ul>
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="rounded-lg bg-primary/5 p-3">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">Pricing Range</p>
                        <p className="text-xs">Implementation: {sek(sol.implFeeRange[0])} - {sek(sol.implFeeRange[1])}</p>
                        <p className="text-xs">Monthly: {sek(sol.monthlyRange[0])} - {sek(sol.monthlyRange[1])}/mo</p>
                      </div>
                      <div className="rounded-lg bg-emerald-500/5 p-3">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">Annual Impact</p>
                        <p className="text-xs">{sol.annualImpact}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground"><strong>Powered by:</strong> {sol.deps.join(" + ")}</p>
                    <div className="rounded-lg bg-primary/8 border-l-2 border-primary p-3">
                      <p className="text-xs font-medium mb-0.5">Sales Talking Point</p>
                      <p className="text-xs text-muted-foreground">{sol.reason}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default function Home() {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Answers>({ ...DEFAULT_ANSWERS });
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);
  const [selectedAgentIds, setSelectedAgentIds] = useState<Set<string>>(new Set());
  const [selectedB2BIds, setSelectedB2BIds] = useState<Set<string>>(new Set());
  const [expandedB2B, setExpandedB2B] = useState<string | null>(null);

  const update = useCallback(<K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleMulti = useCallback((key: keyof Answers, value: string, max?: number) => {
    setAnswers((prev) => {
      const arr = prev[key] as string[];
      if (value.startsWith("none_")) return { ...prev, [key]: arr.includes(value) ? [] : [value] };
      const filtered = arr.filter((v) => !v.startsWith("none_"));
      if (filtered.includes(value)) return { ...prev, [key]: filtered.filter((v) => v !== value) };
      if (max && filtered.length >= max) return prev;
      return { ...prev, [key]: [...filtered, value] };
    });
  }, []);

  const selectSingle = useCallback((key: keyof Answers, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleB2BSelection = useCallback((id: string) => {
    setSelectedB2BIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const canNext = (): boolean => {
    switch (step) {
      case 1: return answers.crm !== null;
      case 2: return answers.comm.length > 0;
      case 3: return answers.video.length > 0;
      case 4: return answers.email !== null;
      case 5: return answers.linkedin !== null && answers.coldEmail !== null;
      case 6: return answers.pm.length > 0 && answers.storage.length > 0;
      case 7: return answers.teamSize !== null;
      case 8: return answers.salesReps >= 1;
      case 9: return answers.erp !== null;
      case 10: return answers.knowledgeRisk !== null && answers.documentVolume !== null;
      case 11: return answers.quotingProcess !== null && answers.customerTracking !== null;
      case 12: return answers.handoverProcess !== null && answers.systemCount !== null;
      default: return true;
    }
  };

  const goStep = (n: number | "results") => {
    if (n === "results") {
      const evaluated = evaluateAgents(answers);
      setSelectedAgentIds(new Set(evaluated.filter((a) => a.status === "compatible").map((a) => a.id)));
      const evaluatedB2B = evaluateB2B(answers);
      setSelectedB2BIds(new Set(evaluatedB2B.filter((s) => s.status === "compatible").map((s) => s.id)));
    }
    setStep(n === "results" ? TOTAL_STEPS + 1 : n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const progressPct = step > TOTAL_STEPS ? 100 : Math.round(((step - 1) / TOTAL_STEPS) * 100);

  const agents = step > TOTAL_STEPS ? evaluateAgents(answers) : [];
  const compatibleAgents = agents.filter((a) => a.status === "compatible");
  const partialAgents = agents.filter((a) => a.status === "partial");
  const notCompatAgents = agents.filter((a) => a.status === "not-compatible");

  const toggleAgentSelection = useCallback((id: string) => {
    setSelectedAgentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selAgent1 = selectedAgentIds.has("agent1");
  const selAgent2 = selectedAgentIds.has("agent2");
  const selAgent3 = selectedAgentIds.has("agent3");

  const pricing = step > TOTAL_STEPS
    ? calculateFullPricing(answers.salesReps, answers.meetingsPerMonth, answers.transcriptsPerMonth, { agent1: selAgent1, agent2: selAgent2, agent3: selAgent3 })
    : null;

  const selectedAgentsList = agents.filter((a) => selectedAgentIds.has(a.id));

  const b2bSolutions = step > TOTAL_STEPS ? evaluateB2B(answers) : [];
  const compatibleB2B = b2bSolutions.filter((s) => s.status === "compatible");
  const partialB2B = b2bSolutions.filter((s) => s.status === "partial");
  const notCompatB2B = b2bSolutions.filter((s) => s.status === "not-compatible");

  const selectedB2BList = b2bSolutions.filter((s) => selectedB2BIds.has(s.id));
  const hasFullSuite = selAgent1 && selAgent2 && selAgent3;
  const b2bPricing = step > TOTAL_STEPS && selectedB2BList.length > 0
    ? calculateB2BPricing(selectedB2BList, hasFullSuite)
    : null;

  const grandTotalMonthly = (pricing?.totalMonthlyBundle ?? 0) + (b2bPricing?.discountedMonthly ?? 0);
  const grandTotalImpl = (pricing?.implementationFee ?? 0) + (b2bPricing?.discountedImplFee ?? 0);

  const reset = () => { setAnswers({ ...DEFAULT_ANSWERS }); setStep(1); setExpandedAgent(null); setSelectedAgentIds(new Set()); setSelectedB2BIds(new Set()); setExpandedB2B(null); };

  return (
    <main className="flex-1">
      <header className="border-b border-border/50 py-12 text-center">
        <img src="/raincode-logo.png" alt="Raincode" className="h-10 mx-auto mb-4" />
        <h1 className="text-2xl sm:text-3xl font-medium mb-2">Automation Compatibility Checker</h1>
        <p className="text-muted-foreground text-sm max-w-xl mx-auto px-4">
          Identify compatible AI Sales Agents and B2B Solutions, generate instant pricing, and download quotations.
        </p>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-6 space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground font-medium">
            <span>{step > TOTAL_STEPS ? "Results" : `Step ${step} of ${TOTAL_STEPS}`}</span>
            <span>{progressPct}%</span>
          </div>
          <Progress value={progressPct} className="h-1.5" />
        </div>

        {step === 1 && (
          <StepCard title="CRM System" stepNum={1}>
            <Question label="What CRM is the client currently using?" hint="Determines compatibility with pipeline and deal-tracking agents." />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CRM_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={"desc" in o ? o.desc : undefined} selected={answers.crm === o.value} onClick={() => selectSingle("crm", o.value)} />)}
            </div>
            <NavButtons canNext={canNext()} onNext={() => goStep(2)} />
          </StepCard>
        )}

        {step === 2 && (
          <StepCard title="Communication Platform" stepNum={2}>
            <Question label="What communication software does the client use?" hint="Select all. Needed for notifications and team integrations." />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {COMM_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} selected={answers.comm.includes(o.value)} onClick={() => toggleMulti("comm", o.value)} />)}
            </div>
            <p className="text-xs text-muted-foreground italic mt-1">Select all that apply</p>
            <NavButtons canNext={canNext()} onBack={() => goStep(1)} onNext={() => goStep(3)} />
          </StepCard>
        )}

        {step === 3 && (
          <StepCard title="Video Meetings" stepNum={3}>
            <Question label="What video conferencing does the client use?" hint="Fireflies AI records and transcribes meetings. Select all platforms." />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {VIDEO_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={"desc" in o ? o.desc : undefined} selected={answers.video.includes(o.value)} onClick={() => toggleMulti("video", o.value)} />)}
            </div>
            <p className="text-xs text-muted-foreground italic mt-1">Select all that apply</p>
            <NavButtons canNext={canNext()} onBack={() => goStep(2)} onNext={() => goStep(4)} />
          </StepCard>
        )}

        {step === 4 && (
          <StepCard title="Email & Calendar" stepNum={4}>
            <Question label="What email and calendar system does the client use?" hint="Required for scheduling agents, email automation, and meeting detection." />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {EMAIL_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={o.desc} selected={answers.email === o.value} onClick={() => selectSingle("email", o.value)} />)}
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(3)} onNext={() => goStep(5)} />
          </StepCard>
        )}

        {step === 5 && (
          <StepCard title="Outreach Channels" stepNum={5}>
            <Question label="Does the client actively use LinkedIn for outreach?" hint="Enables lead-gen and prospecting AI agents via Clay integration." />
            <div className="grid grid-cols-2 gap-2">
              <OptionButton label="Yes, actively" desc="Sends connection requests, messages prospects" selected={answers.linkedin === "yes"} onClick={() => selectSingle("linkedin", "yes")} />
              <OptionButton label="No" desc="Does not use LinkedIn for sales outreach" selected={answers.linkedin === "no"} onClick={() => selectSingle("linkedin", "no")} />
            </div>
            <div className="mt-6">
              <Question label="Does the client do cold email outreach?" hint="Enables email sequencing and lead nurture AI agents." />
              <div className="grid grid-cols-2 gap-2 mt-2">
                <OptionButton label="Yes" desc="Runs cold email campaigns" selected={answers.coldEmail === "yes"} onClick={() => selectSingle("coldEmail", "yes")} />
                <OptionButton label="No" desc="Inbound only or referral-based" selected={answers.coldEmail === "no"} onClick={() => selectSingle("coldEmail", "no")} />
              </div>
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(4)} onNext={() => goStep(6)} />
          </StepCard>
        )}

        {step === 6 && (
          <StepCard title="Project Management & Storage" stepNum={6}>
            <Question label="What project management tool does the client use?" hint="Select all. Enables action-item agents from meetings." />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PM_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} selected={answers.pm.includes(o.value)} onClick={() => toggleMulti("pm", o.value)} />)}
            </div>
            <p className="text-xs text-muted-foreground italic mt-1">Select all that apply</p>
            <div className="mt-6">
              <Question label="What document storage does the client use?" hint="For meeting recordings, transcripts, and document automation." />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {STORAGE_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} selected={answers.storage.includes(o.value)} onClick={() => toggleMulti("storage", o.value)} />)}
              </div>
              <p className="text-xs text-muted-foreground italic mt-1">Select all that apply</p>
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(5)} onNext={() => goStep(7)} />
          </StepCard>
        )}

        {step === 7 && (
          <StepCard title="Team & Priorities" stepNum={7}>
            <Question label="How large is the client's sales/operations team?" hint="Helps determine agent tier and pricing." />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {["1-5", "6-20", "21-50", "50+"].map((v) => <OptionButton key={v} label={v} selected={answers.teamSize === v} onClick={() => selectSingle("teamSize", v)} />)}
            </div>
            <div className="mt-6">
              <Question label="What are the client's top priorities?" hint="Select up to 3 to personalize recommendations." />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {PRIORITY_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} selected={answers.priority.includes(o.value)} onClick={() => toggleMulti("priority", o.value, 3)} />)}
              </div>
              <p className="text-xs text-muted-foreground italic mt-1">Select up to 3</p>
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(6)} onNext={() => goStep(8)} />
          </StepCard>
        )}

        {step === 8 && (
          <StepCard title="Sales Agent Usage" stepNum={8}>
            <Question label="Configure usage volume for sales agent pricing" hint="These determine monthly costs based on the client's scale." />
            <div className="space-y-6">
              <NumberInput label="How many sales reps will use the tools?" hint="Base tier covers 3 reps. Extra reps scale pricing proportionally." value={answers.salesReps} onChange={(n) => update("salesReps", n)} min={1} max={50} step={1} />
              <NumberInput label="Estimated meetings per month" hint="Base: 60/mo (~20/rep). Over 60 adds 70%. Over 100: +499 kr per 20." value={answers.meetingsPerMonth} onChange={(n) => update("meetingsPerMonth", n)} min={10} max={500} step={10} />
              <NumberInput label="Estimated transcripts per month" hint="Base: 60/mo (~20/rep). Same scaling as meetings." value={answers.transcriptsPerMonth} onChange={(n) => update("transcriptsPerMonth", n)} min={10} max={500} step={10} />
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(7)} onNext={() => goStep(9)} />
          </StepCard>
        )}

        {step === 9 && (
          <StepCard title="ERP & Business Systems" stepNum={9}>
            <Question label="What ERP system does the client use?" hint="Determines compatibility with document processing, quoting, and integration solutions." />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ERP_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={"desc" in o ? o.desc : undefined} selected={answers.erp === o.value} onClick={() => selectSingle("erp", o.value)} />)}
            </div>
            <div className="mt-6">
              <Question label="How many disconnected systems does the client use?" hint="ERP, CRM, spreadsheets, email — how fragmented is their workflow?" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
                {SYSTEM_COUNT_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={o.desc} selected={answers.systemCount === o.value} onClick={() => selectSingle("systemCount", o.value)} />)}
              </div>
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(8)} onNext={() => goStep(10)} />
          </StepCard>
        )}

        {step === 10 && (
          <StepCard title="Knowledge & Documents" stepNum={10}>
            <Question label="Is there a risk of losing critical knowledge?" hint="Key employees retiring, leaving, or knowledge concentrated in few people." />
            <div className="grid grid-cols-2 gap-2">
              {KNOWLEDGE_RISK_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={"desc" in o ? o.desc : undefined} selected={answers.knowledgeRisk === o.value} onClick={() => selectSingle("knowledgeRisk", o.value)} />)}
            </div>
            <div className="mt-6">
              <Question label="How much document/data entry does the client do?" hint="Invoices, timesheets, purchase orders — manual entry into systems." />
              <div className="grid grid-cols-2 gap-2 mt-2">
                {DOCUMENT_VOLUME_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={o.desc} selected={answers.documentVolume === o.value} onClick={() => selectSingle("documentVolume", o.value)} />)}
              </div>
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(9)} onNext={() => goStep(11)} />
          </StepCard>
        )}

        {step === 11 && (
          <StepCard title="Quoting & Customer Tracking" stepNum={11}>
            <Question label="How does the client generate quotes/proposals?" hint="Manual quoting is one of the highest-ROI automation opportunities." />
            <div className="grid grid-cols-2 gap-2">
              {QUOTING_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={"desc" in o ? o.desc : undefined} selected={answers.quotingProcess === o.value} onClick={() => selectSingle("quotingProcess", o.value)} />)}
            </div>
            <div className="mt-6">
              <Question label="How does the client track customer health and churn risk?" hint="Proactive monitoring prevents revenue loss from inactive accounts." />
              <div className="grid grid-cols-2 gap-2 mt-2">
                {CUSTOMER_TRACKING_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={o.desc} selected={answers.customerTracking === o.value} onClick={() => selectSingle("customerTracking", o.value)} />)}
              </div>
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(10)} onNext={() => goStep(12)} />
          </StepCard>
        )}

        {step === 12 && (
          <StepCard title="Handovers & B2B Priorities" stepNum={12}>
            <Question label="How does the client handle sales-to-operations handovers?" hint="Incomplete handovers cause rework, delays, and lost revenue." />
            <div className="grid grid-cols-2 gap-2">
              {HANDOVER_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} desc={"desc" in o ? o.desc : undefined} selected={answers.handoverProcess === o.value} onClick={() => selectSingle("handoverProcess", o.value)} />)}
            </div>
            <div className="mt-6">
              <Question label="Which B2B pain points are most urgent?" hint="Select up to 3 to prioritize recommendations." />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {B2B_PRIORITY_OPTIONS.map((o) => <OptionButton key={o.value} label={o.label} selected={answers.b2bPriority.includes(o.value)} onClick={() => toggleMulti("b2bPriority", o.value, 3)} />)}
              </div>
              <p className="text-xs text-muted-foreground italic mt-1">Select up to 3</p>
            </div>
            <NavButtons canNext={canNext()} onBack={() => goStep(11)} onNext={() => goStep("results")} nextLabel="See Results & Pricing" />
          </StepCard>
        )}

        {step > TOTAL_STEPS && (
          <div className="space-y-6">
            {/* Client Tech Stack */}
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Client Tech Stack</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {answers.crm && answers.crm !== "none_crm" && <Badge variant="secondary" className="text-xs">{CRM_OPTIONS.find(o => o.value === answers.crm)?.label}</Badge>}
                  {answers.erp && answers.erp !== "none_erp" && <Badge variant="secondary" className="text-xs">{ERP_OPTIONS.find(o => o.value === answers.erp)?.label}</Badge>}
                  {answers.comm.filter(c => !c.startsWith("none")).map(c => <Badge key={c} variant="secondary" className="text-xs">{COMM_OPTIONS.find(o => o.value === c)?.label}</Badge>)}
                  {answers.video.filter(v => !v.startsWith("none")).map(v => <Badge key={v} variant="secondary" className="text-xs">{VIDEO_OPTIONS.find(o => o.value === v)?.label}</Badge>)}
                  {answers.email && <Badge variant="secondary" className="text-xs">{EMAIL_OPTIONS.find(o => o.value === answers.email)?.label}</Badge>}
                  {answers.linkedin === "yes" && <Badge variant="secondary" className="text-xs">LinkedIn Active</Badge>}
                  {answers.coldEmail === "yes" && <Badge variant="secondary" className="text-xs">Cold Email</Badge>}
                  {answers.pm.filter(p => !p.startsWith("none")).map(p => <Badge key={p} variant="secondary" className="text-xs">{PM_OPTIONS.find(o => o.value === p)?.label}</Badge>)}
                  {answers.storage.filter(s => !s.startsWith("none")).map(s => <Badge key={s} variant="secondary" className="text-xs">{STORAGE_OPTIONS.find(o => o.value === s)?.label}</Badge>)}
                  <Badge variant="secondary" className="text-xs">Team: {answers.teamSize}</Badge>
                  <Badge variant="secondary" className="text-xs">{answers.salesReps} reps</Badge>
                </div>
              </CardContent>
            </Card>

            {/* ─── AI SALES AGENTS SECTION ─── */}
            <div className="border-t border-border pt-4">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                AI Sales Agents
                <Badge variant="outline" className="text-xs text-muted-foreground">Agent Suite</Badge>
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <SummaryCard num={compatibleAgents.length} label="Compatible" color="text-emerald-400" />
              <SummaryCard num={partialAgents.length} label="Partial" color="text-yellow-400" />
              <SummaryCard num={notCompatAgents.length} label="Not Compatible" color="text-red-400" />
              <SummaryCard num={agents.length} label="Total Agents" color="text-primary" />
            </div>

            {pricing && (selAgent1 || selAgent2 || selAgent3) && (
              <Card className="border-primary/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    Sales Agent Pricing <Badge variant="outline" className="text-xs text-muted-foreground">SEK/month</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3">
                    {pricing.agent1 && <PricingRow label="Agent 1: Outreach Motor" price={pricing.agent1.totalMonthly} detail={pricing.agent1.included} overage={pricing.agent1.overage} />}
                    {pricing.agent2 && <PricingRow label="Agent 2: Meeting Prep" price={pricing.agent2.totalMonthly} detail={pricing.agent2.included} overage={pricing.agent2.overage} />}
                    {pricing.agent3 && <PricingRow label="Agent 3: Post-Meeting" price={pricing.agent3.totalMonthly} detail={pricing.agent3.included} overage={pricing.agent3.overage} />}
                  </div>
                  <div className="border-t border-border pt-3 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Individual total</span>
                      <span>{sek(pricing.totalMonthlyIndividual)}</span>
                    </div>
                    {pricing.fullSuite && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-emerald-400 font-medium">Full Suite Bundle (-{pricing.fullSuite.savingsPercent}%)</span>
                          <span className="text-emerald-400 font-medium">{sek(pricing.fullSuite.monthlyRetainer)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>You save</span>
                          <span>{sek(pricing.fullSuite.savings)}/mo</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between text-sm border-t border-border pt-2">
                      <span className="text-muted-foreground">Implementation fee (one-time)</span>
                      <span>{sek(pricing.implementationFee)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {compatibleAgents.length > 0 && <AgentSection title={`Ready to Deploy (${compatibleAgents.length})`} color="text-emerald-400" agents={compatibleAgents} expanded={expandedAgent} onToggle={setExpandedAgent} selectedIds={selectedAgentIds} onSelect={toggleAgentSelection} />}
            {partialAgents.length > 0 && <AgentSection title={`Partially Compatible (${partialAgents.length})`} color="text-yellow-400" agents={partialAgents} expanded={expandedAgent} onToggle={setExpandedAgent} selectedIds={selectedAgentIds} onSelect={toggleAgentSelection} />}
            {notCompatAgents.length > 0 && <AgentSection title={`Not Compatible (${notCompatAgents.length})`} color="text-red-400" agents={notCompatAgents} expanded={expandedAgent} onToggle={setExpandedAgent} selectedIds={selectedAgentIds} onSelect={toggleAgentSelection} />}

            {/* ─── B2B AI SOLUTIONS SECTION ─── */}
            <div className="border-t border-border pt-4">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                B2B AI Solutions
                <Badge variant="outline" className="text-xs text-muted-foreground">Operations & Automation</Badge>
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <SummaryCard num={compatibleB2B.length} label="Compatible" color="text-emerald-400" />
              <SummaryCard num={partialB2B.length} label="Partial" color="text-yellow-400" />
              <SummaryCard num={notCompatB2B.length} label="Not Compatible" color="text-red-400" />
              <SummaryCard num={b2bSolutions.length} label="Total Solutions" color="text-primary" />
            </div>

            {b2bPricing && (
              <Card className="border-primary/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    B2B Solution Pricing <Badge variant="outline" className="text-xs text-muted-foreground">SEK</Badge>
                    {hasFullSuite && <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]">Full Suite: -10% on B2B</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3">
                    {b2bPricing.solutions.map((s) => (
                      <div key={s.id} className="flex items-start justify-between gap-4 rounded-lg border border-border/50 bg-card p-3">
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">Implementation: {sek(s.implFee)}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-semibold">{sek(s.monthlyRetainer)}</p>
                          <p className="text-xs text-muted-foreground">/mo</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border pt-3 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total monthly</span>
                      <span>{sek(b2bPricing.totalMonthly)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total implementation</span>
                      <span>{sek(b2bPricing.totalImplFee)}</span>
                    </div>
                    {b2bPricing.discountPercent > 0 && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-emerald-400 font-medium">Discount (-{b2bPricing.discountPercent}%)</span>
                          <span className="text-emerald-400 font-medium">-{sek(b2bPricing.bundleDiscount)}</span>
                        </div>
                        <div className="flex justify-between text-sm border-t border-border pt-2">
                          <span className="font-medium">Discounted implementation</span>
                          <span className="font-medium">{sek(b2bPricing.discountedImplFee)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">Discounted monthly</span>
                          <span className="font-medium">{sek(b2bPricing.discountedMonthly)}/mo</span>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {compatibleB2B.length > 0 && <B2BSection title={`Compatible Solutions (${compatibleB2B.length})`} color="text-emerald-400" solutions={compatibleB2B} expanded={expandedB2B} onToggle={setExpandedB2B} selectedIds={selectedB2BIds} onSelect={toggleB2BSelection} />}
            {partialB2B.length > 0 && <B2BSection title={`Partial Compatibility (${partialB2B.length})`} color="text-yellow-400" solutions={partialB2B} expanded={expandedB2B} onToggle={setExpandedB2B} selectedIds={selectedB2BIds} onSelect={toggleB2BSelection} />}
            {notCompatB2B.length > 0 && <B2BSection title={`Not Compatible (${notCompatB2B.length})`} color="text-red-400" solutions={notCompatB2B} expanded={expandedB2B} onToggle={setExpandedB2B} selectedIds={selectedB2BIds} onSelect={toggleB2BSelection} />}

            {/* ─── GRAND TOTAL ─── */}
            {(pricing || b2bPricing) && (
              <Card className="border-primary bg-primary/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Combined Quotation Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {pricing && (selAgent1 || selAgent2 || selAgent3) && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Sales Agents monthly</span>
                      <span>{sek(pricing.totalMonthlyBundle)}/mo</span>
                    </div>
                  )}
                  {b2bPricing && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">B2B Solutions monthly</span>
                      <span>{sek(b2bPricing.discountedMonthly)}/mo</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-semibold border-t border-border pt-3">
                    <span>Total Monthly</span>
                    <span className="text-primary">{sek(grandTotalMonthly)}/mo</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-border pt-2">
                    <span className="text-muted-foreground">Total Implementation (one-time)</span>
                    <span className="font-medium">{sek(grandTotalImpl)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{selectedAgentIds.size} agent{selectedAgentIds.size !== 1 ? "s" : ""} + {selectedB2BIds.size} solution{selectedB2BIds.size !== 1 ? "s" : ""} selected</span>
                    {hasFullSuite && <span className="text-emerald-400">Full Suite discount applied to B2B</span>}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Raincode Infrastructure */}
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Provided by Raincode (No Client Setup)</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {["Claude AI", "n8n", "Supabase", "Clay", "Firecrawl", "Hetzner", "Upstash Redis", "Qdrant", "Infisical"].map((d) => (
                    <Badge key={d} className="bg-primary/10 text-primary border-primary/20 text-xs">&#10003; {d}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="outline" onClick={reset}>Start Over</Button>
              <Button
                onClick={() => generatePDF(answers, selectedAgentsList, pricing, selectedB2BList, b2bPricing, grandTotalMonthly, grandTotalImpl)}
                disabled={selectedAgentsList.length === 0 && selectedB2BList.length === 0}
              >
                Download PDF Quotation
              </Button>
              <span className="text-xs text-muted-foreground self-center">
                {selectedAgentIds.size + selectedB2BIds.size} item{selectedAgentIds.size + selectedB2BIds.size !== 1 ? "s" : ""} selected
              </span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
