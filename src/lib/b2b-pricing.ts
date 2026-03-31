import type { B2BResult } from "./types";

export interface B2BSolutionPricing {
  id: string;
  name: string;
  implFee: number;
  monthlyRetainer: number;
}

export interface B2BPricingResult {
  solutions: B2BSolutionPricing[];
  totalImplFee: number;
  totalMonthly: number;
  bundleDiscount: number;
  discountedImplFee: number;
  discountedMonthly: number;
  hasFullSuiteDiscount: boolean;
  discountPercent: number;
}

// Complexity-based implementation fee scaling
// 1 solution: mid-range price
// 2-3 solutions: 10% volume discount on implementation
// 4+ solutions: 15% volume discount on implementation
function getVolumeDiscount(count: number): number {
  if (count >= 4) return 0.15;
  if (count >= 2) return 0.10;
  return 0;
}

export function calculateB2BPricing(
  selectedSolutions: B2BResult[],
  hasFullSuiteSalesAgents: boolean
): B2BPricingResult {
  const solutions: B2BSolutionPricing[] = selectedSolutions.map((s) => {
    // Use midpoint of ranges
    const implFee = Math.round((s.implFeeRange[0] + s.implFeeRange[1]) / 2);
    const monthlyRetainer = Math.round(
      (s.monthlyRange[0] + s.monthlyRange[1]) / 2
    );
    return {
      id: s.id,
      name: s.name,
      implFee,
      monthlyRetainer,
    };
  });

  const totalImplFee = solutions.reduce((sum, s) => sum + s.implFee, 0);
  const totalMonthly = solutions.reduce((sum, s) => sum + s.monthlyRetainer, 0);

  // Volume discount on implementation
  const volumeDiscount = getVolumeDiscount(solutions.length);

  // Full Suite Sales Agents gives 10% discount on B2B solutions
  const fullSuiteDiscount = hasFullSuiteSalesAgents ? 0.10 : 0;

  // Combined discount (volume + full suite, capped at 25%)
  const combinedDiscount = Math.min(volumeDiscount + fullSuiteDiscount, 0.25);

  const discountedImplFee = Math.round(totalImplFee * (1 - combinedDiscount));
  const discountedMonthly = Math.round(totalMonthly * (1 - fullSuiteDiscount));
  const bundleDiscount = totalImplFee - discountedImplFee + (totalMonthly - discountedMonthly);

  return {
    solutions,
    totalImplFee,
    totalMonthly,
    bundleDiscount,
    discountedImplFee,
    discountedMonthly,
    hasFullSuiteDiscount: hasFullSuiteSalesAgents,
    discountPercent: Math.round(combinedDiscount * 100),
  };
}
