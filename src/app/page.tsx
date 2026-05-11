import Link from "next/link";

const features = [
  {
    icon: "🎯",
    title: "Personalized for You",
    text: "Recommendations based on your home, energy use, and budget — not generic advice.",
  },
  {
    icon: "💰",
    title: "Real Incentive Data",
    text: "Federal tax credits, state rebates, and utility programs calculated for your situation.",
  },
  {
    icon: "📊",
    title: "Clear ROI Estimates",
    text: "See estimated costs, savings, and payback periods so you can make informed decisions.",
  },
];

const upgrades = [
  "Heat Pump HVAC",
  "Heat Pump Water Heater",
  "Rooftop Solar",
  "Insulation & Weatherization",
  "Electric Vehicle",
  "Energy Audit",
];

export default function Home() {
  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 text-white">
        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center sm:py-32">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-green-200">
            Smart Home Energy Upgrades
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            The Next Big Thing
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-green-100">
            Not sure whether to go solar, get a heat pump, or buy an EV?
            Answer a few questions about your home and energy use, and
            we&apos;ll show you the upgrades with the best return on investment
            — plus the incentives you qualify for.
          </p>
          <Link
            href="/questionnaire"
            className="mt-10 inline-block rounded-full bg-white px-8 py-4 text-lg font-semibold text-green-700 shadow-lg transition hover:bg-green-50 hover:shadow-xl"
          >
            Get Your Recommendations
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">
          How It Works
        </h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-3xl">
                {f.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Upgrade Types */}
      <section className="bg-green-50/50 px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Upgrades We Analyze
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {upgrades.map((u) => (
              <span
                key={u}
                className="rounded-full border border-green-200 bg-white px-5 py-2 text-sm font-medium text-green-800"
              >
                {u}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Ready to find your next upgrade?
        </h2>
        <p className="mt-4 text-gray-500">
          It takes about 2 minutes. No account required.
        </p>
        <Link
          href="/questionnaire"
          className="mt-8 inline-block rounded-full bg-green-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-green-700 hover:shadow-xl"
        >
          Get Started
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 px-6 py-8 text-center text-sm text-gray-500">
        <p>
          Powered by public data from the DOE, EIA, and Rewiring America.
          Estimates are for informational purposes only.
        </p>
      </footer>
    </main>
  );
}
