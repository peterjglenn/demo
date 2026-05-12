export interface QuestionnaireInputs {
  zipCode: string;
  homeType: "single_family" | "townhouse" | "condo" | "mobile_home";
  homeSqFt: number;
  yearBuilt: number;
  stories: 1 | 2 | 3;

  heatingFuel:
    | "natural_gas"
    | "electric_resistance"
    | "heat_pump"
    | "propane"
    | "oil"
    | "none";
  hasCentralAC: boolean;
  monthlyElectricBill: number;
  monthlyGasBill: number | null;
  waterHeaterFuel: "natural_gas" | "electric" | "propane" | "unknown";

  hasVehicle: boolean;
  annualMiles: number | null;
  monthlyGasSpend: number | null;

  ownerStatus: "homeowner" | "renter";
  householdSize: number;
  householdIncome: number;
}

export type UpgradeType =
  | "heat_pump_hvac"
  | "heat_pump_water_heater"
  | "solar"
  | "insulation"
  | "ev"
  | "energy_audit";

export interface CostRange {
  low: number;
  high: number;
}

export interface Incentive {
  name: string;
  type: "tax_credit" | "rebate" | "other";
  amount: number;
  source: "federal" | "state" | "utility";
}

export interface Recommendation {
  type: UpgradeType;
  title: string;
  description: string;
  priority: number;
  estimatedCost: CostRange;
  estimatedAnnualSavings: CostRange;
  incentives: Incentive[];
  netCost: CostRange;
  paybackYears: number | null;
  co2ReductionLbs: number;
  confidence: "high" | "medium" | "low";
}

export type ClimateZone = "hot" | "mixed_hot" | "mixed_cold" | "cold" | "very_cold";

export interface EnergyPrices {
  electricityRate: number; // $/kWh
  gasRate: number; // $/therm
  propaneRate: number; // $/gallon
  oilRate: number; // $/gallon
  gasolineRate: number; // $/gallon
}
