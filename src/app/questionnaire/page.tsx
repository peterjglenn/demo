"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { QuestionnaireInputs } from "@/lib/types";

const STEPS = ["Home Basics", "Energy Profile", "Vehicle", "Household"];

const HOME_TYPES = [
  { value: "single_family", label: "Single Family" },
  { value: "townhouse", label: "Townhouse" },
  { value: "condo", label: "Condo / Apartment" },
  { value: "mobile_home", label: "Mobile / Manufactured" },
] as const;

const HEATING_FUELS = [
  { value: "natural_gas", label: "Natural Gas" },
  { value: "electric_resistance", label: "Electric (baseboard/furnace)" },
  { value: "heat_pump", label: "Heat Pump (already have one)" },
  { value: "propane", label: "Propane" },
  { value: "oil", label: "Heating Oil" },
  { value: "none", label: "No heating system" },
] as const;

const WATER_HEATER_FUELS = [
  { value: "natural_gas", label: "Natural Gas" },
  { value: "electric", label: "Electric" },
  { value: "propane", label: "Propane" },
  { value: "unknown", label: "Not sure" },
] as const;

const INCOME_BRACKETS = [
  { value: 30000, label: "Under $40,000" },
  { value: 50000, label: "$40,000 - $60,000" },
  { value: 75000, label: "$60,000 - $90,000" },
  { value: 110000, label: "$90,000 - $130,000" },
  { value: 160000, label: "$130,000 - $200,000" },
  { value: 250000, label: "$200,000 - $300,000" },
  { value: 400000, label: "Over $300,000" },
];

type FormData = {
  zipCode: string;
  homeType: string;
  homeSqFt: string;
  yearBuilt: string;
  stories: string;
  heatingFuel: string;
  hasCentralAC: string;
  monthlyElectricBill: string;
  monthlyGasBill: string;
  waterHeaterFuel: string;
  hasVehicle: string;
  annualMiles: string;
  monthlyGasSpend: string;
  ownerStatus: string;
  householdSize: string;
  householdIncome: string;
};

const DEFAULT_FORM: FormData = {
  zipCode: "",
  homeType: "single_family",
  homeSqFt: "",
  yearBuilt: "",
  stories: "1",
  heatingFuel: "natural_gas",
  hasCentralAC: "true",
  monthlyElectricBill: "",
  monthlyGasBill: "",
  waterHeaterFuel: "natural_gas",
  hasVehicle: "true",
  annualMiles: "12000",
  monthlyGasSpend: "",
  ownerStatus: "homeowner",
  householdSize: "2",
  householdIncome: "75000",
};

function FieldLabel({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
      {children}
    </label>
  );
}

function InputField({
  id,
  type = "text",
  value,
  onChange,
  placeholder,
  suffix,
}: {
  id: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  suffix?: string;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm transition focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
      />
      {suffix && (
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
          {suffix}
        </span>
      )}
    </div>
  );
}

function SelectField({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string | number; label: string }[];
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm transition focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function RadioGroup({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex gap-4">
      {options.map((o) => (
        <label key={o.value} className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={(e) => onChange(e.target.value)}
            className="h-4 w-4 text-green-600 focus:ring-green-500"
          />
          <span className="text-sm">{o.label}</span>
        </label>
      ))}
    </div>
  );
}

export default function QuestionnairePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (field: keyof FormData) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  function validateStep(): boolean {
    const errs: Record<string, string> = {};

    if (step === 0) {
      if (!/^\d{5}$/.test(form.zipCode)) errs.zipCode = "Enter a 5-digit zip code";
      const sqft = Number(form.homeSqFt);
      if (!sqft || sqft < 200 || sqft > 20000) errs.homeSqFt = "Enter between 200 and 20,000";
      const year = Number(form.yearBuilt);
      if (!year || year < 1800 || year > new Date().getFullYear())
        errs.yearBuilt = "Enter a valid year";
    }

    if (step === 1) {
      const elec = Number(form.monthlyElectricBill);
      if (!form.monthlyElectricBill || elec < 0) errs.monthlyElectricBill = "Enter your monthly electric bill";
    }

    if (step === 2 && form.hasVehicle === "true") {
      const miles = Number(form.annualMiles);
      if (!miles || miles < 0) errs.annualMiles = "Enter estimated annual miles";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleNext() {
    if (!validateStep()) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  }

  function handleSubmit() {
    const inputs: QuestionnaireInputs = {
      zipCode: form.zipCode,
      homeType: form.homeType as QuestionnaireInputs["homeType"],
      homeSqFt: Number(form.homeSqFt),
      yearBuilt: Number(form.yearBuilt),
      stories: Number(form.stories) as 1 | 2 | 3,
      heatingFuel: form.heatingFuel as QuestionnaireInputs["heatingFuel"],
      hasCentralAC: form.hasCentralAC === "true",
      monthlyElectricBill: Number(form.monthlyElectricBill),
      monthlyGasBill: form.monthlyGasBill ? Number(form.monthlyGasBill) : null,
      waterHeaterFuel: form.waterHeaterFuel as QuestionnaireInputs["waterHeaterFuel"],
      hasVehicle: form.hasVehicle === "true",
      annualMiles: form.hasVehicle === "true" ? Number(form.annualMiles) || null : null,
      monthlyGasSpend: form.monthlyGasSpend ? Number(form.monthlyGasSpend) : null,
      ownerStatus: form.ownerStatus as QuestionnaireInputs["ownerStatus"],
      householdSize: Number(form.householdSize),
      householdIncome: Number(form.householdIncome),
    };

    const encoded = btoa(JSON.stringify(inputs));
    router.push(`/results?data=${encoded}`);
  }

  const errorMsg = (field: string) =>
    errors[field] ? <p className="mt-1 text-xs text-red-500">{errors[field]}</p> : null;

  return (
    <main className="flex-1 bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-2xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold text-green-700">
            The Next Big Thing
          </Link>
          <span className="text-sm text-gray-500">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mx-auto max-w-2xl px-6 pt-6">
        <div className="flex gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1">
              <div
                className={`h-2 rounded-full transition-colors ${
                  i <= step ? "bg-green-500" : "bg-gray-200"
                }`}
              />
              <p
                className={`mt-1 text-xs ${
                  i === step ? "font-semibold text-green-700" : "text-gray-400"
                }`}
              >
                {s}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-2xl px-6 py-8">
        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200 sm:p-8">
          {/* Step 0: Home Basics */}
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Tell us about your home</h2>
              <div>
                <FieldLabel htmlFor="zipCode">Zip Code</FieldLabel>
                <InputField id="zipCode" value={form.zipCode} onChange={set("zipCode")} placeholder="e.g. 90210" />
                {errorMsg("zipCode")}
              </div>
              <div>
                <FieldLabel htmlFor="homeType">Home Type</FieldLabel>
                <SelectField id="homeType" value={form.homeType} onChange={set("homeType")} options={HOME_TYPES} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="homeSqFt">Square Footage</FieldLabel>
                  <InputField id="homeSqFt" type="number" value={form.homeSqFt} onChange={set("homeSqFt")} placeholder="e.g. 1800" suffix="sq ft" />
                  {errorMsg("homeSqFt")}
                </div>
                <div>
                  <FieldLabel htmlFor="yearBuilt">Year Built</FieldLabel>
                  <InputField id="yearBuilt" type="number" value={form.yearBuilt} onChange={set("yearBuilt")} placeholder="e.g. 1985" />
                  {errorMsg("yearBuilt")}
                </div>
              </div>
              <div>
                <FieldLabel>Stories</FieldLabel>
                <RadioGroup
                  name="stories"
                  value={form.stories}
                  onChange={set("stories")}
                  options={[
                    { value: "1", label: "1 story" },
                    { value: "2", label: "2 stories" },
                    { value: "3", label: "3+" },
                  ]}
                />
              </div>
            </div>
          )}

          {/* Step 1: Energy Profile */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Your energy profile</h2>
              <div>
                <FieldLabel htmlFor="heatingFuel">Primary Heating Fuel</FieldLabel>
                <SelectField id="heatingFuel" value={form.heatingFuel} onChange={set("heatingFuel")} options={HEATING_FUELS} />
              </div>
              <div>
                <FieldLabel>Central Air Conditioning?</FieldLabel>
                <RadioGroup
                  name="hasCentralAC"
                  value={form.hasCentralAC}
                  onChange={set("hasCentralAC")}
                  options={[
                    { value: "true", label: "Yes" },
                    { value: "false", label: "No" },
                  ]}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="monthlyElectricBill">Monthly Electric Bill</FieldLabel>
                  <InputField id="monthlyElectricBill" type="number" value={form.monthlyElectricBill} onChange={set("monthlyElectricBill")} placeholder="e.g. 150" suffix="$/mo" />
                  {errorMsg("monthlyElectricBill")}
                </div>
                <div>
                  <FieldLabel htmlFor="monthlyGasBill">Monthly Gas Bill (if any)</FieldLabel>
                  <InputField id="monthlyGasBill" type="number" value={form.monthlyGasBill} onChange={set("monthlyGasBill")} placeholder="e.g. 80" suffix="$/mo" />
                </div>
              </div>
              <div>
                <FieldLabel htmlFor="waterHeaterFuel">Water Heater Fuel</FieldLabel>
                <SelectField id="waterHeaterFuel" value={form.waterHeaterFuel} onChange={set("waterHeaterFuel")} options={WATER_HEATER_FUELS} />
              </div>
            </div>
          )}

          {/* Step 2: Vehicle */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Your vehicle</h2>
              <div>
                <FieldLabel>Do you have a car or truck?</FieldLabel>
                <RadioGroup
                  name="hasVehicle"
                  value={form.hasVehicle}
                  onChange={set("hasVehicle")}
                  options={[
                    { value: "true", label: "Yes" },
                    { value: "false", label: "No" },
                  ]}
                />
              </div>
              {form.hasVehicle === "true" && (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor="annualMiles">Estimated Annual Miles</FieldLabel>
                      <InputField id="annualMiles" type="number" value={form.annualMiles} onChange={set("annualMiles")} placeholder="e.g. 12000" suffix="mi/yr" />
                      {errorMsg("annualMiles")}
                    </div>
                    <div>
                      <FieldLabel htmlFor="monthlyGasSpend">Monthly Gas Spend</FieldLabel>
                      <InputField id="monthlyGasSpend" type="number" value={form.monthlyGasSpend} onChange={set("monthlyGasSpend")} placeholder="e.g. 200" suffix="$/mo" />
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Step 3: Household */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Your household</h2>
              <div>
                <FieldLabel>Do you own or rent?</FieldLabel>
                <RadioGroup
                  name="ownerStatus"
                  value={form.ownerStatus}
                  onChange={set("ownerStatus")}
                  options={[
                    { value: "homeowner", label: "Homeowner" },
                    { value: "renter", label: "Renter" },
                  ]}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="householdSize">Household Size</FieldLabel>
                  <SelectField
                    id="householdSize"
                    value={form.householdSize}
                    onChange={set("householdSize")}
                    options={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
                      value: n,
                      label: `${n} ${n === 1 ? "person" : "people"}`,
                    }))}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="householdIncome">Household Income</FieldLabel>
                  <SelectField
                    id="householdIncome"
                    value={form.householdIncome}
                    onChange={set("householdIncome")}
                    options={INCOME_BRACKETS}
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    Used to determine incentive eligibility. Not stored.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 flex items-center justify-between">
            {step > 0 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="rounded-lg px-6 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
              >
                Back
              </button>
            ) : (
              <Link
                href="/"
                className="rounded-lg px-6 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
              >
                Cancel
              </Link>
            )}
            <button
              onClick={handleNext}
              className="rounded-lg bg-green-600 px-8 py-3 text-sm font-semibold text-white shadow transition hover:bg-green-700"
            >
              {step === STEPS.length - 1 ? "See My Recommendations" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
