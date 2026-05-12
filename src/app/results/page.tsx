"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import Link from "next/link";
import type { QuestionnaireInputs, Recommendation } from "@/lib/types";
import { getRecommendations } from "@/lib/calculations";
import { formatRange, formatCurrency, formatPayback, formatNumber } from "@/lib/formatting";

const UPGRADE_ICONS: Record<string, string> = {
  heat_pump_hvac: "🌡️",
  heat_pump_water_heater: "🚿",
  solar: "☀️",
  insulation: "🏠",
  ev: "🚗",
  energy_audit: "🔍",
};

function RecommendationCard({
  rec,
  rank,
}: {
  rec: Recommendation;
  rank: number;
}) {
  const totalIncentives = rec.incentives.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-green-50 text-2xl">
          {UPGRADE_ICONS[rec.type] || "⚡"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">
              {rank}
            </span>
            <h3 className="text-lg font-bold">{rec.title}</h3>
          </div>
          <p className="mt-1 text-sm text-gray-500">{rec.description}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <p className="text-xs font-medium uppercase text-gray-400">
            Est. Cost
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatRange(rec.estimatedCost)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase text-gray-400">
            Annual Savings
          </p>
          <p className="mt-1 text-sm font-semibold text-green-600">
            {formatRange(rec.estimatedAnnualSavings)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase text-gray-400">
            Net Cost
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatRange(rec.netCost)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase text-gray-400">
            Payback
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatPayback(rec.paybackYears)}
          </p>
        </div>
      </div>

      {/* Payback bar visualization */}
      {rec.paybackYears !== null && rec.paybackYears > 0 && (
        <div className="mt-4">
          <div className="h-2 w-full rounded-full bg-gray-100">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-green-400 to-green-600 transition-all"
              style={{
                width: `${Math.min(100, (1 / rec.paybackYears) * 100 * 5)}%`,
              }}
            />
          </div>
          <p className="mt-1 text-xs text-gray-400">
            Faster payback →
          </p>
        </div>
      )}

      {/* Incentives */}
      {rec.incentives.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-medium uppercase text-gray-400">
            Available Incentives
          </p>
          <div className="flex flex-wrap gap-2">
            {rec.incentives.map((inc) => (
              <span
                key={inc.name}
                className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 border border-green-200"
              >
                {inc.source === "federal" ? "🇺🇸" : "📍"}{" "}
                {inc.name}: {formatCurrency(inc.amount)}
              </span>
            ))}
          </div>
          {totalIncentives > 0 && (
            <p className="text-sm font-medium text-green-600">
              Total incentives: {formatCurrency(totalIncentives)}
            </p>
          )}
        </div>
      )}

      {/* CO2 */}
      {rec.co2ReductionLbs > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
          <span>🌍</span>
          <span>
            Estimated {formatNumber(rec.co2ReductionLbs)} lbs CO₂ reduction per year
          </span>
        </div>
      )}
    </div>
  );
}

function ResultsContent() {
  const searchParams = useSearchParams();

  const { inputs, recommendations } = useMemo(() => {
    const dataParam = searchParams.get("data");
    if (!dataParam) return { inputs: null, recommendations: [] };

    try {
      const parsed = JSON.parse(atob(dataParam)) as QuestionnaireInputs;
      const recs = getRecommendations(parsed);
      return { inputs: parsed, recommendations: recs };
    } catch {
      return { inputs: null, recommendations: [] };
    }
  }, [searchParams]);

  if (!inputs) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">No data found</h1>
          <p className="mt-2 text-gray-500">
            Please complete the questionnaire first.
          </p>
          <Link
            href="/questionnaire"
            className="mt-6 inline-block rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white"
          >
            Start Questionnaire
          </Link>
        </div>
      </main>
    );
  }

  const totalSavingsLow = recommendations.reduce(
    (s, r) => s + r.estimatedAnnualSavings.low,
    0,
  );
  const totalSavingsHigh = recommendations.reduce(
    (s, r) => s + r.estimatedAnnualSavings.high,
    0,
  );
  const totalCO2 = recommendations.reduce((s, r) => s + r.co2ReductionLbs, 0);

  return (
    <main className="flex-1 bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-3xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold text-green-700">
            The Next Big Thing
          </Link>
          <Link
            href="/questionnaire"
            className="text-sm font-medium text-green-600 hover:text-green-700"
          >
            Start Over
          </Link>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white">
        <div className="mx-auto max-w-3xl px-6 py-8 text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Your Personalized Recommendations
          </h1>
          <p className="mt-2 text-green-100">
            Based on your {formatNumber(inputs.homeSqFt)} sq ft home in{" "}
            {inputs.zipCode}
          </p>
          <div className="mt-6 flex justify-center gap-8">
            <div>
              <p className="text-3xl font-bold">
                {formatRange({ low: totalSavingsLow, high: totalSavingsHigh })}
              </p>
              <p className="mt-1 text-sm text-green-200">
                potential annual savings
              </p>
            </div>
            <div className="border-l border-green-400/50 pl-8">
              <p className="text-3xl font-bold">
                {formatNumber(totalCO2)}
              </p>
              <p className="mt-1 text-sm text-green-200">
                lbs CO₂ reduction/year
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="mx-auto max-w-3xl px-6 py-8">
        {recommendations.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg font-semibold">
              No recommendations found for your profile.
            </p>
            <p className="mt-2 text-gray-500">
              Try adjusting your inputs — you may already be well-optimized!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {recommendations.map((rec, i) => (
              <RecommendationCard key={rec.type} rec={rec} rank={i + 1} />
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-12 rounded-lg bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">
          <p className="font-semibold">Important Disclaimer</p>
          <p className="mt-1">
            These estimates are based on national averages, public data from the
            DOE and EIA, and simplified energy models. Actual costs, savings, and
            incentive eligibility may vary based on your specific situation. We
            recommend getting professional quotes before making purchase
            decisions. Incentive information may not reflect the latest
            available programs.
          </p>
        </div>

        {/* Data Sources */}
        <div className="mt-6 text-center text-xs text-gray-400">
          <p>
            Data sources: U.S. Energy Information Administration (EIA) •
            Department of Energy (DOE) • Rewiring America • EPA
          </p>
        </div>
      </div>
    </main>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />
            <p className="mt-4 text-gray-500">Calculating your recommendations...</p>
          </div>
        </main>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
