import { QuestionnaireInputs, EnergyPrices, Recommendation, Incentive } from "../types";
import {
  AVG_ICE_MPG,
  EV_MILES_PER_KWH,
  EV_MAINTENANCE_SAVINGS_PER_MILE,
  CO2_PER_GALLON_GASOLINE,
  CO2_PER_KWH,
} from "../constants";

export function calculateEV(
  inputs: QuestionnaireInputs,
  prices: EnergyPrices,
): Recommendation | null {
  if (!inputs.hasVehicle) return null;

  const annualMiles = inputs.annualMiles ?? 12000;
  if (annualMiles < 5000) return null;

  const annualGasSpend = inputs.monthlyGasSpend
    ? inputs.monthlyGasSpend * 12
    : (annualMiles / AVG_ICE_MPG) * prices.gasolineRate;

  const annualEvElecCost =
    (annualMiles / EV_MILES_PER_KWH) * prices.electricityRate;
  const fuelSavings = annualGasSpend - annualEvElecCost;
  const maintenanceSavings = annualMiles * EV_MAINTENANCE_SAVINGS_PER_MILE;
  const totalSavings = fuelSavings + maintenanceSavings;

  if (totalSavings < 100) return null;

  const costLow = 5000;
  const costHigh = 15000;

  const incentives: Incentive[] = [
    {
      name: "Federal New EV Tax Credit",
      type: "tax_credit",
      amount: 7500,
      source: "federal",
    },
  ];

  // Income cap for federal EV credit
  if (inputs.householdIncome > 300000) {
    incentives[0].amount = 0;
  }

  const totalIncentives = incentives.reduce((s, i) => s + i.amount, 0);

  const gallonsSaved = annualMiles / AVG_ICE_MPG;
  const evKwh = annualMiles / EV_MILES_PER_KWH;
  const co2Reduction =
    gallonsSaved * CO2_PER_GALLON_GASOLINE - evKwh * CO2_PER_KWH;

  return {
    type: "ev",
    title: "Electric Vehicle",
    description:
      "Switching to an EV eliminates gas costs and reduces maintenance expenses. Combined with home solar, you can drive on sunshine.",
    priority: 0,
    estimatedCost: { low: costLow, high: costHigh },
    estimatedAnnualSavings: {
      low: Math.round(totalSavings * 0.75),
      high: Math.round(totalSavings * 1.15),
    },
    incentives,
    netCost: {
      low: Math.max(0, costLow - totalIncentives),
      high: Math.max(0, costHigh - totalIncentives),
    },
    paybackYears:
      totalSavings > 0
        ? Math.round(
            (((costLow + costHigh) / 2 - totalIncentives) / totalSavings) * 10,
          ) / 10
        : null,
    co2ReductionLbs: Math.round(Math.max(0, co2Reduction)),
    confidence: "high",
  };
}
