import { QuestionnaireInputs, Recommendation } from "../types";

export function calculateEnergyAudit(
  inputs: QuestionnaireInputs,
): Recommendation | null {
  const isOldHome = inputs.yearBuilt < 2000;
  const highBills = inputs.monthlyElectricBill > 200;

  if (!isOldHome && !highBills) return null;

  return {
    type: "energy_audit",
    title: "Professional Energy Audit",
    description:
      "A certified energy auditor evaluates your home's efficiency with blower door tests and thermal imaging to pinpoint exactly where you're losing energy and money.",
    priority: 0,
    estimatedCost: { low: 200, high: 500 },
    estimatedAnnualSavings: { low: 200, high: 500 },
    incentives: [],
    netCost: { low: 200, high: 500 },
    paybackYears: 1,
    co2ReductionLbs: 500,
    confidence: "low",
  };
}
