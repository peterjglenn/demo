import {
  QuestionnaireInputs,
  EnergyPrices,
  Recommendation,
  Incentive,
  ClimateZone,
} from "../types";
import {
  CLIMATE_ZONE_HEATING_FRACTION,
  CLIMATE_ZONE_COOLING_FRACTION,
  insulationWasteFactor,
  CO2_PER_KWH,
  CO2_PER_THERM,
} from "../constants";

export function calculateInsulation(
  inputs: QuestionnaireInputs,
  prices: EnergyPrices,
  climateZone: ClimateZone,
): Recommendation | null {
  const wasteFactor = insulationWasteFactor(inputs.yearBuilt);
  if (wasteFactor < 0.08) return null;

  const annualElectricCost = inputs.monthlyElectricBill * 12;
  const annualGasCost = (inputs.monthlyGasBill ?? 0) * 12;
  const heatingFraction = CLIMATE_ZONE_HEATING_FRACTION[climateZone];
  const coolingFraction = CLIMATE_ZONE_COOLING_FRACTION[climateZone];

  let heatingCost = 0;
  if (
    inputs.heatingFuel === "natural_gas" ||
    inputs.heatingFuel === "propane" ||
    inputs.heatingFuel === "oil"
  ) {
    heatingCost = annualGasCost * 0.85;
  } else {
    heatingCost = annualElectricCost * heatingFraction;
  }

  const coolingCost = annualElectricCost * coolingFraction;
  const conditioningCost = heatingCost + coolingCost;

  // Insulation captures ~70% of the waste
  const savings = conditioningCost * wasteFactor * 0.7;
  if (savings < 50) return null;

  const isRenter = inputs.ownerStatus === "renter";
  const costLow = isRenter ? 150 : 2000;
  const costHigh = isRenter ? 500 : Math.min(6000, 2000 + inputs.homeSqFt * 1.5);

  const incentives: Incentive[] = isRenter
    ? []
    : [
        {
          name: "Federal 25C Insulation Tax Credit",
          type: "tax_credit",
          amount: 1200,
          source: "federal",
        },
      ];

  if (!isRenter && inputs.householdIncome < 150000) {
    incentives.push({
      name: "IRA HEAR Rebate",
      type: "rebate",
      amount: 1600,
      source: "federal",
    });
  }

  const totalIncentives = incentives.reduce((s, i) => s + i.amount, 0);

  // CO2 estimation
  let co2Reduction = 0;
  const energySaved = conditioningCost * wasteFactor * 0.7;
  if (
    inputs.heatingFuel === "natural_gas" ||
    inputs.heatingFuel === "propane" ||
    inputs.heatingFuel === "oil"
  ) {
    const gasSaved = (heatingCost * wasteFactor * 0.7) / prices.gasRate;
    const elecSaved =
      (coolingCost * wasteFactor * 0.7) / prices.electricityRate;
    co2Reduction = gasSaved * CO2_PER_THERM + elecSaved * CO2_PER_KWH;
  } else {
    co2Reduction = (energySaved / prices.electricityRate) * CO2_PER_KWH;
  }

  return {
    type: "insulation",
    title: isRenter ? "Weatherization" : "Insulation & Air Sealing",
    description: isRenter
      ? "Simple weatherization like window film, weatherstripping, and door sweeps can reduce drafts and lower your energy bills."
      : "Upgrading attic and wall insulation reduces heating and cooling waste, making your home more comfortable year-round.",
    priority: 0,
    estimatedCost: { low: costLow, high: costHigh },
    estimatedAnnualSavings: {
      low: Math.round(savings * 0.7),
      high: Math.round(savings * 1.3),
    },
    incentives,
    netCost: {
      low: Math.max(0, costLow - totalIncentives),
      high: Math.max(0, costHigh - totalIncentives),
    },
    paybackYears:
      savings > 0
        ? Math.round(
            (((costLow + costHigh) / 2 - totalIncentives) / savings) * 10,
          ) / 10
        : null,
    co2ReductionLbs: Math.round(Math.max(0, co2Reduction)),
    confidence: inputs.yearBuilt < 1980 ? "high" : "medium",
  };
}
