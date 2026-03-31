// ─── Pricing Constants (SEK) ───
export const BASE_PRICES = {
  agent1: 4200, // Outreach Motor monthly retainer
  agent2: 1400, // Meeting Prep monthly retainer
  agent3: 1500, // Post-Meeting monthly retainer
  fullSuite: 6500, // All 3 bundled (15% discount)
  enterprise: 15000, // Full Suite + Dedicated Clay
} as const;

export const IMPLEMENTATION_FEES = {
  starter: 40000, // Agent 1 only
  fullSuite: 65000, // All 3
  enterprise: 80000, // Custom + white-label
} as const;

// ─── Capacity per base tier ───
const AGENT1_BASE_SEQUENCES = 300; // 300 sequences/mo base
const SEQUENCES_PER_REP = 100; // ~100 sequences per rep
const AGENT1_BASE_REPS = 3;

const AGENT2_BASE_MEETINGS = 60; // 60 meetings/mo base
const MEETINGS_PER_REP = 20; // ~20 meetings per rep
const AGENT2_BASE_REPS = 3;

const AGENT3_BASE_TRANSCRIPTS = 60; // 60 transcripts/mo base
const TRANSCRIPTS_PER_REP = 20; // ~20 transcripts per rep
const AGENT3_BASE_REPS = 3;

// ─── Overage pricing ───
const AGENT2_OVERAGE_PER_20 = 499; // 499 SEK per 20 extra meetings
const AGENT3_OVERAGE_PER_20 = 499; // 499 SEK per 20 extra transcripts

// ─── Types ───
export interface AgentPricing {
  monthlyRetainer: number;
  overageCharge: number;
  totalMonthly: number;
  included: string;
  overage: string | null;
  repsSupported: number;
}

export interface PricingResult {
  agent1: AgentPricing | null;
  agent2: AgentPricing | null;
  agent3: AgentPricing | null;
  fullSuite: {
    monthlyRetainer: number;
    savings: number;
    savingsPercent: number;
  } | null;
  implementationFee: number;
  totalMonthlyIndividual: number;
  totalMonthlyBundle: number;
}

// ─── Calculate Agent 1: Outreach Motor ───
export function calculateAgent1(reps: number): AgentPricing {
  // Base covers 3 reps (300 sequences). Each additional rep adds proportionally.
  if (reps <= AGENT1_BASE_REPS) {
    return {
      monthlyRetainer: BASE_PRICES.agent1,
      overageCharge: 0,
      totalMonthly: BASE_PRICES.agent1,
      included: `${AGENT1_BASE_SEQUENCES} sequences/mo (${AGENT1_BASE_REPS} reps)`,
      overage: null,
      repsSupported: AGENT1_BASE_REPS,
    };
  }

  // Scale linearly: price per rep = base / 3, then multiply
  const pricePerRep = Math.round(BASE_PRICES.agent1 / AGENT1_BASE_REPS);
  const totalMonthly = pricePerRep * reps;
  const totalSequences = reps * SEQUENCES_PER_REP;

  return {
    monthlyRetainer: BASE_PRICES.agent1,
    overageCharge: totalMonthly - BASE_PRICES.agent1,
    totalMonthly,
    included: `${totalSequences} sequences/mo (${reps} reps)`,
    overage: `+${reps - AGENT1_BASE_REPS} reps @ ${pricePerRep.toLocaleString()} kr/rep`,
    repsSupported: reps,
  };
}

// ─── Calculate Agent 2: Meeting Prep ───
export function calculateAgent2(reps: number, meetingsPerMonth: number): AgentPricing {
  const baseMeetings = AGENT2_BASE_MEETINGS;

  if (meetingsPerMonth <= baseMeetings) {
    return {
      monthlyRetainer: BASE_PRICES.agent2,
      overageCharge: 0,
      totalMonthly: BASE_PRICES.agent2,
      included: `${baseMeetings} meetings/mo (${Math.ceil(baseMeetings / MEETINGS_PER_REP)} reps)`,
      overage: null,
      repsSupported: Math.ceil(meetingsPerMonth / MEETINGS_PER_REP),
    };
  }

  // Up to ~100 meetings: 70% markup on base
  if (meetingsPerMonth <= 100) {
    const totalMonthly = Math.round(BASE_PRICES.agent2 * 1.7);
    return {
      monthlyRetainer: BASE_PRICES.agent2,
      overageCharge: totalMonthly - BASE_PRICES.agent2,
      totalMonthly,
      included: `${meetingsPerMonth} meetings/mo`,
      overage: `Scaled tier: +70% (up to 100 meetings)`,
      repsSupported: Math.ceil(meetingsPerMonth / MEETINGS_PER_REP),
    };
  }

  // Above 100: base * 1.7 + 499 per additional 20 meetings
  const scaledBase = Math.round(BASE_PRICES.agent2 * 1.7);
  const extraMeetings = meetingsPerMonth - 100;
  const extraBlocks = Math.ceil(extraMeetings / 20);
  const overageCharge = extraBlocks * AGENT2_OVERAGE_PER_20;
  const totalMonthly = scaledBase + overageCharge;

  return {
    monthlyRetainer: BASE_PRICES.agent2,
    overageCharge: totalMonthly - BASE_PRICES.agent2,
    totalMonthly,
    included: `${meetingsPerMonth} meetings/mo`,
    overage: `Scaled tier + ${extraBlocks} x ${AGENT2_OVERAGE_PER_20} kr (${extraMeetings} extra meetings)`,
    repsSupported: Math.ceil(meetingsPerMonth / MEETINGS_PER_REP),
  };
}

// ─── Calculate Agent 3: Post-Meeting ───
export function calculateAgent3(reps: number, transcriptsPerMonth: number): AgentPricing {
  const baseTranscripts = AGENT3_BASE_TRANSCRIPTS;

  if (transcriptsPerMonth <= baseTranscripts) {
    return {
      monthlyRetainer: BASE_PRICES.agent3,
      overageCharge: 0,
      totalMonthly: BASE_PRICES.agent3,
      included: `${baseTranscripts} transcripts/mo (${Math.ceil(baseTranscripts / TRANSCRIPTS_PER_REP)} reps)`,
      overage: null,
      repsSupported: Math.ceil(transcriptsPerMonth / TRANSCRIPTS_PER_REP),
    };
  }

  // Up to ~100 transcripts: 70% markup
  if (transcriptsPerMonth <= 100) {
    const totalMonthly = Math.round(BASE_PRICES.agent3 * 1.7);
    return {
      monthlyRetainer: BASE_PRICES.agent3,
      overageCharge: totalMonthly - BASE_PRICES.agent3,
      totalMonthly,
      included: `${transcriptsPerMonth} transcripts/mo`,
      overage: `Scaled tier: +70% (up to 100 transcripts)`,
      repsSupported: Math.ceil(transcriptsPerMonth / TRANSCRIPTS_PER_REP),
    };
  }

  // Above 100: base * 1.7 + 499 per 20
  const scaledBase = Math.round(BASE_PRICES.agent3 * 1.7);
  const extra = transcriptsPerMonth - 100;
  const extraBlocks = Math.ceil(extra / 20);
  const overageCharge = extraBlocks * AGENT3_OVERAGE_PER_20;
  const totalMonthly = scaledBase + overageCharge;

  return {
    monthlyRetainer: BASE_PRICES.agent3,
    overageCharge: totalMonthly - BASE_PRICES.agent3,
    totalMonthly,
    included: `${transcriptsPerMonth} transcripts/mo`,
    overage: `Scaled tier + ${extraBlocks} x ${AGENT3_OVERAGE_PER_20} kr (${extra} extra transcripts)`,
    repsSupported: Math.ceil(transcriptsPerMonth / TRANSCRIPTS_PER_REP),
  };
}

// ─── Full pricing calculation ───
export function calculateFullPricing(
  reps: number,
  meetingsPerMonth: number,
  transcriptsPerMonth: number,
  selectedAgents: { agent1: boolean; agent2: boolean; agent3: boolean }
): PricingResult {
  const a1 = selectedAgents.agent1 ? calculateAgent1(reps) : null;
  const a2 = selectedAgents.agent2
    ? calculateAgent2(reps, meetingsPerMonth)
    : null;
  const a3 = selectedAgents.agent3
    ? calculateAgent3(reps, transcriptsPerMonth)
    : null;

  const totalIndividual =
    (a1?.totalMonthly ?? 0) + (a2?.totalMonthly ?? 0) + (a3?.totalMonthly ?? 0);

  // Bundle discount: 15% off when all 3 selected
  const allSelected =
    selectedAgents.agent1 && selectedAgents.agent2 && selectedAgents.agent3;
  const bundleTotal = allSelected
    ? Math.round(totalIndividual * 0.85)
    : totalIndividual;
  const savings = totalIndividual - bundleTotal;

  // Implementation fee
  let implFee = 0;
  const agentCount = [selectedAgents.agent1, selectedAgents.agent2, selectedAgents.agent3].filter(Boolean).length;
  if (agentCount === 1 && selectedAgents.agent1) implFee = IMPLEMENTATION_FEES.starter;
  else if (agentCount >= 2) implFee = IMPLEMENTATION_FEES.fullSuite;

  return {
    agent1: a1,
    agent2: a2,
    agent3: a3,
    fullSuite: allSelected
      ? { monthlyRetainer: bundleTotal, savings, savingsPercent: 15 }
      : null,
    implementationFee: implFee,
    totalMonthlyIndividual: totalIndividual,
    totalMonthlyBundle: bundleTotal,
  };
}
