import {
  QuestionnaireInputs,
  EnergyPrices,
  Recommendation,
  Incentive,
} from "../types";
import {
  HPWH_UEF,
  ELECTRIC_WH_UEF,
  GAS_WH_UEF,
  BTU_PER_THERM,
  BTU_PER_KWH,
  CO2_PER_KWH,
  CO2_PER_THERM,
} from "../constants";

export function calculateHPWH(
  inputs: QuestionnaireInputs,
  prices: EnergyPrices,
): Recommendation | null {
  if (inputs.ownerStatus === "renter") return null;
  if (inputs.waterHeaterFuel === "unknown") return null;

  const annualElectricCost = inputs.monthlyElectricBill * 12;
  const annualGasCost = (inputs.monthlyGasBill ?? 0) * 12;

  // Water heating is ~18% of home energy
  const waterHeatingFraction = 0.18;
  let annualWaterHeatingCost = 0;
  let savings = 0;
  let co2Reduction = 0;

  switch (inputs.waterHeaterFuel) {
    case "electric": {
      annualWaterHeatingCost = annualElectricCost * waterHeatingFraction;
      const efficiencyGain = 1 - ELECTRIC_WH_UEF / HPWH_UEF;
      savings = annualWaterHeatingCost * efficiencyGain;
      const kwhSaved = savings / prices.electricityRate;
      co2Reduction = kwhSaved * CO2_PER_KWH;
      break;
    }
    case "natural_gas": {
      annualWaterHeatingCost = annualGasCost * 0.35; // gas WH is ~35% of gas bill
      const therms = annualWaterHeatingCost / prices.gasRate;
      const btu = therms * BTU_PER_THERM * GAS_WH_UEF;
      const hpwhElecCost =
        (btu / HPWH_UEF / BTU_PER_KWH) * prices.electricityRate;
      savings = annualWaterHeatingCost - hpwhElecCost;
      co2Reduction =
        therms * CO2_PER_THERM -
        (btu / HPWH_UEF / BTU_PER_KWH) * CO2_PER_KWH;
      break;
    }
    case "propane": {
      annualWaterHeatingCost = annualGasCost > 0 ? annualGasCost * 0.35 : 600;
      savings = annualWaterHeatingCost * 0.55;
      co2Reduction = savings * 5;
      break;
    }
  }

  if (savings < 30) return null;

  const costLow = 1500;
  const costHigh = 3500;

  const incentives: Incentive[] = [
    {
      name: "Federal 25C Water Heater Tax Credit",
      type: "tax_credit",
      amount: 2000,
      source: "federal",
    },
  ];

  if (inputs.householdIncome < 150000) {
    incentives.push({
      name: "IRA HEAR Rebate",
      type: "rebate",
      amount: 1750,
      source: "federal",
    });
  }

  const totalIncentives = incentives.reduce((s, i) => s + i.amount, 0);

  return {
    type: "heat_pump_water_heater",
    title: "Heat Pump Water Heater",
    description:
      "A heat pump water heater uses 2-3x less energy than a conventional water heater by pulling heat from surrounding air.",
    priority: 0,
    estimatedCost: { low: costLow, high: costHigh },
    estimatedAnnualSavings: {
      low: Math.round(savings * 0.8),
      high: Math.round(savings * 1.2),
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
    confidence: "medium",
  };
}
