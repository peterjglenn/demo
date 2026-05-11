import { z } from "zod";

export const homeBasicsSchema = z.object({
  zipCode: z.string().regex(/^\d{5}$/, "Enter a valid 5-digit zip code"),
  homeType: z.enum(["single_family", "townhouse", "condo", "mobile_home"]),
  homeSqFt: z.number().min(200, "Must be at least 200 sq ft").max(20000),
  yearBuilt: z.number().min(1800).max(new Date().getFullYear()),
  stories: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export const energySchema = z.object({
  heatingFuel: z.enum([
    "natural_gas",
    "electric_resistance",
    "heat_pump",
    "propane",
    "oil",
    "none",
  ]),
  hasCentralAC: z.boolean(),
  monthlyElectricBill: z.number().min(0).max(2000),
  monthlyGasBill: z.number().min(0).max(1000).nullable(),
  waterHeaterFuel: z.enum(["natural_gas", "electric", "propane", "unknown"]),
});

export const vehicleSchema = z.object({
  hasVehicle: z.boolean(),
  annualMiles: z.number().min(0).max(100000).nullable(),
  monthlyGasSpend: z.number().min(0).max(1000).nullable(),
});

export const householdSchema = z.object({
  ownerStatus: z.enum(["homeowner", "renter"]),
  householdSize: z.number().min(1).max(8),
  householdIncome: z.number().min(0).max(10000000),
});

export const questionnaireSchema = homeBasicsSchema
  .merge(energySchema)
  .merge(vehicleSchema)
  .merge(householdSchema);
