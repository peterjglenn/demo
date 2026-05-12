import {
  QuestionnaireInputs,
  EnergyPrices,
  Recommendation,
  Incentive,
  ClimateZone,
} from "../types";
import { CLIMATE_ZONE_SUN_HOURS, CO2_PER_KWH } from "../constants";

export function calculateSolar(
  inputs: QuestionnaireInputs,
  prices: EnergyPrices,
  climateZone: ClimateZone,
): Recommendation | null {
  if (inputs.ownerStatus === "renter") return null;
  if (inputs.homeType === "condo") return null;

  const annualElectricCost = inputs.monthlyElectricBill * 12;
  const annualKwh = annualElectricCost / prices.electricityRate;
  const sunHours = CLIMATE_ZONE_SUN_HOURS[climateZone];

  // System size to cover ~90% of usage (conservative)
  const systemSizeKw = annualKwh / (sunHours * 365 * 0.8) * 0.9;
  const clampedSize = Math.min(Math.max(systemSizeKw, 3), 15);

  const annualProductionKwh = clampedSize * sunHours * 365 * 0.8;
  const annualSavings = annualProductionKwh * prices.electricityRate;

  if (annualSavings < 200) return null;

  const costPerWatt = 3.0;
  const grossCost = Math.round(clampedSize * 1000 * costPerWatt);
  const costLow = Math.round(grossCost * 0.85);
  const costHigh = Math.round(grossCost * 1.15);

  const itcAmount = Math.round(grossCost * 0.3);
  const incentives: Incentive[] = [
    {
      name: "Federal Solar ITC (30%)",
      type: "tax_credit",
      amount: itcAmount,
      source: "federal",
    },
  ];

  const totalIncentives = itcAmount;
  const co2Reduction = Math.round(annualProductionKwh * CO2_PER_KWH);

  return {
    type: "solar",
    title: "Rooftop Solar Panels",
    description: `A ${clampedSize.toFixed(1)} kW solar system could offset most of your electricity usage with clean energy and lock in energy costs for 25+ years.`,
    priority: 0,
    estimatedCost: { low: costLow, high: costHigh },
    estimatedAnnualSavings: {
      low: Math.round(annualSavings * 0.8),
      high: Math.round(annualSavings * 1.1),
    },
    incentives,
    netCost: {
      low: Math.max(0, costLow - totalIncentives),
      high: Math.max(0, costHigh - totalIncentives),
    },
    paybackYears:
      annualSavings > 0
        ? Math.round(
            (((costLow + costHigh) / 2 - totalIncentives) / annualSavings) * 10,
          ) / 10
        : null,
    co2ReductionLbs: co2Reduction,
    confidence: "medium",
  };
}
