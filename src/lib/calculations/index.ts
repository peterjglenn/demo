import {
  QuestionnaireInputs,
  EnergyPrices,
  Recommendation,
} from "../types";
import { DEFAULT_ENERGY_PRICES, getClimateZone } from "../constants";
import { calculateHeatPump } from "./heat-pump";
import { calculateHPWH } from "./heat-pump-water-heater";
import { calculateSolar } from "./solar";
import { calculateInsulation } from "./insulation";
import { calculateEV } from "./ev";
import { calculateEnergyAudit } from "./energy-audit";

function scoreRecommendation(r: Recommendation): number {
  const midCost = (r.netCost.low + r.netCost.high) / 2;
  const midSavings = (r.estimatedAnnualSavings.low + r.estimatedAnnualSavings.high) / 2;

  let score = midCost > 0 ? (midSavings / midCost) * 100 : 200;

  if (r.confidence === "high") score += 10;
  else if (r.confidence === "medium") score += 5;

  const totalIncentives = r.incentives.reduce((s, i) => s + i.amount, 0);
  if (totalIncentives > 1000) score += 15;

  return score;
}

export function getRecommendations(
  inputs: QuestionnaireInputs,
  energyPrices?: Partial<EnergyPrices>,
): Recommendation[] {
  const prices: EnergyPrices = { ...DEFAULT_ENERGY_PRICES, ...energyPrices };
  const climateZone = getClimateZone(inputs.zipCode);

  const candidates = [
    calculateHeatPump(inputs, prices, climateZone),
    calculateHPWH(inputs, prices),
    calculateSolar(inputs, prices, climateZone),
    calculateInsulation(inputs, prices, climateZone),
    calculateEV(inputs, prices),
    calculateEnergyAudit(inputs),
  ].filter((r): r is Recommendation => r !== null);

  const scored = candidates.map((r) => ({
    ...r,
    priority: scoreRecommendation(r),
  }));

  scored.sort((a, b) => b.priority - a.priority);

  // Energy audit always goes last if we have other recommendations
  const audit = scored.find((r) => r.type === "energy_audit");
  const nonAudit = scored.filter((r) => r.type !== "energy_audit");

  if (nonAudit.length >= 3) {
    return nonAudit.slice(0, 5);
  }

  if (audit) {
    return [...nonAudit, audit].slice(0, 5);
  }

  return nonAudit.slice(0, 5);
}
