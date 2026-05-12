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
  HEAT_PUMP_COP,
  GAS_FURNACE_AFUE,
  BTU_PER_THERM,
  BTU_PER_KWH,
  BTU_PER_GALLON_PROPANE,
  BTU_PER_GALLON_OIL,
  OLD_AC_SEER,
  NEW_HEAT_PUMP_SEER,
  CO2_PER_KWH,
  CO2_PER_THERM,
  CO2_PER_GALLON_PROPANE,
  CO2_PER_GALLON_OIL,
} from "../constants";

export function calculateHeatPump(
  inputs: QuestionnaireInputs,
  prices: EnergyPrices,
  climateZone: ClimateZone,
): Recommendation | null {
  if (inputs.ownerStatus === "renter") return null;
  if (inputs.heatingFuel === "heat_pump") return null;
  if (inputs.heatingFuel === "none" && !inputs.hasCentralAC) return null;

  const annualElectricCost = inputs.monthlyElectricBill * 12;
  const annualGasCost = (inputs.monthlyGasBill ?? 0) * 12;
  const heatingFraction = CLIMATE_ZONE_HEATING_FRACTION[climateZone];
  const coolingFraction = CLIMATE_ZONE_COOLING_FRACTION[climateZone];

  let annualHeatingCost = 0;
  let heatingBTU = 0;
  let heatingSavings = 0;
  let heatingCO2Reduction = 0;

  switch (inputs.heatingFuel) {
    case "natural_gas": {
      annualHeatingCost = annualGasCost * 0.85; // ~85% of gas bill is heating
      const therms = annualHeatingCost / prices.gasRate;
      heatingBTU = therms * BTU_PER_THERM * GAS_FURNACE_AFUE;
      const hpElectricityCost =
        (heatingBTU / HEAT_PUMP_COP / BTU_PER_KWH) * prices.electricityRate;
      heatingSavings = annualHeatingCost - hpElectricityCost;
      heatingCO2Reduction =
        therms * CO2_PER_THERM -
        (heatingBTU / HEAT_PUMP_COP / BTU_PER_KWH) * CO2_PER_KWH;
      break;
    }
    case "electric_resistance": {
      annualHeatingCost = annualElectricCost * heatingFraction;
      heatingBTU =
        (annualHeatingCost / prices.electricityRate) * BTU_PER_KWH;
      heatingSavings = annualHeatingCost * (1 - 1 / HEAT_PUMP_COP);
      const oldKwh = annualHeatingCost / prices.electricityRate;
      const newKwh = oldKwh / HEAT_PUMP_COP;
      heatingCO2Reduction = (oldKwh - newKwh) * CO2_PER_KWH;
      break;
    }
    case "propane": {
      annualHeatingCost = annualGasCost > 0 ? annualGasCost * 0.85 : annualElectricCost * heatingFraction;
      const gallons = annualHeatingCost / prices.propaneRate;
      heatingBTU = gallons * BTU_PER_GALLON_PROPANE * 0.9;
      const hpCost =
        (heatingBTU / HEAT_PUMP_COP / BTU_PER_KWH) * prices.electricityRate;
      heatingSavings = annualHeatingCost - hpCost;
      heatingCO2Reduction =
        gallons * CO2_PER_GALLON_PROPANE -
        (heatingBTU / HEAT_PUMP_COP / BTU_PER_KWH) * CO2_PER_KWH;
      break;
    }
    case "oil": {
      annualHeatingCost = annualGasCost > 0 ? annualGasCost * 0.85 : 2500;
      const oilGallons = annualHeatingCost / prices.oilRate;
      heatingBTU = oilGallons * BTU_PER_GALLON_OIL * 0.85;
      const hpCostOil =
        (heatingBTU / HEAT_PUMP_COP / BTU_PER_KWH) * prices.electricityRate;
      heatingSavings = annualHeatingCost - hpCostOil;
      heatingCO2Reduction =
        oilGallons * CO2_PER_GALLON_OIL -
        (heatingBTU / HEAT_PUMP_COP / BTU_PER_KWH) * CO2_PER_KWH;
      break;
    }
    default:
      break;
  }

  let coolingSavings = 0;
  if (inputs.hasCentralAC) {
    const annualCoolingCost = annualElectricCost * coolingFraction;
    coolingSavings = annualCoolingCost * (1 - OLD_AC_SEER / NEW_HEAT_PUMP_SEER);
  }

  const totalSavings = Math.max(0, heatingSavings + coolingSavings);
  if (totalSavings < 50) return null;

  const baseCost = 4000 + inputs.homeSqFt * 3;
  const costLow = Math.round(baseCost * 0.8);
  const costHigh = Math.round(baseCost * 1.4);

  const incentives: Incentive[] = [
    {
      name: "Federal 25C Heat Pump Tax Credit",
      type: "tax_credit",
      amount: 2000,
      source: "federal",
    },
  ];

  if (inputs.householdIncome < 80000) {
    incentives.push({
      name: "IRA HEAR Rebate (low income)",
      type: "rebate",
      amount: 8000,
      source: "federal",
    });
  } else if (inputs.householdIncome < 150000) {
    incentives.push({
      name: "IRA HEAR Rebate (moderate income)",
      type: "rebate",
      amount: 4000,
      source: "federal",
    });
  }

  const totalIncentives = incentives.reduce((s, i) => s + i.amount, 0);

  return {
    type: "heat_pump_hvac",
    title: "Heat Pump HVAC System",
    description:
      "Replace your current heating and cooling system with a high-efficiency heat pump that can cut energy costs significantly while reducing carbon emissions.",
    priority: 0,
    estimatedCost: { low: costLow, high: costHigh },
    estimatedAnnualSavings: {
      low: Math.round(totalSavings * 0.75),
      high: Math.round(totalSavings * 1.25),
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
    co2ReductionLbs: Math.round(Math.max(0, heatingCO2Reduction)),
    confidence: "medium",
  };
}
