"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ScenarioComparison } from "@/components/ScenarioComparison";
import { apiUrl } from "@/lib/api";
import type { SavedScenario } from "@/types";

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [leftId, setLeftId] = useState("");
  const [rightId, setRightId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(apiUrl("/api/scenarios"));
        const data = await response.json();
        if (!response.ok) {
          setError(data.error || "Saved scenarios could not be loaded.");
          return;
        }
        const loaded = data.scenarios as SavedScenario[];
        setScenarios(loaded);
        if (loaded.length >= 2) {
          setLeftId(loaded[0].id);
          setRightId(loaded[1].id);
        }
      } catch {
        setError("Could not reach the scenarios API.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const left = scenarios.find((scenario) => scenario.id === leftId);
  const right = scenarios.find((scenario) => scenario.id === rightId);

  function swapScenarios() {
    setLeftId(rightId);
    setRightId(leftId);
  }

  return (
    <div className="space-y-8">
      <section className="beige-card rounded-3xl p-6 sm:p-8">
        <span className="inline-flex rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-3 py-1 text-xs font-semibold text-[#7c471a]">
          Side-by-Side Analysis
        </span>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#231f1a]">
          Compare saved scenarios
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#695e4f]">
          Select any two workloads persisted in Neon PostgreSQL to inspect cost
          deltas, deployment choices, and capacity profiles side by side.
        </p>
      </section>

      {loading ? (
        <div className="beige-card rounded-2xl p-6 text-sm text-[#695e4f]">
          Loading saved scenarios from Neon PostgreSQL...
        </div>
      ) : null}

      {error ? (
        <p className="rounded-xl border border-[#dfb4b0] bg-[#fbeae8] px-4 py-3 text-sm font-medium text-[#a3332d]">
          {error}
        </p>
      ) : null}

      {!loading && !error && scenarios.length < 2 ? (
        <div className="beige-card rounded-2xl p-6 text-sm text-[#352f27]">
          <p className="font-semibold text-[#231f1a]">
            At least two saved scenarios are required for comparison.
          </p>
          <p className="mt-1 text-[#695e4f]">
            Currently found {scenarios.length} saved scenario(s). Analyse a
            workload on the Advisor page and save two scenarios first.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex rounded-xl bg-[#9a5b25] px-4 py-2 text-xs font-semibold text-[#fcf9f2] hover:bg-[#7c471a]"
          >
            Go to Workload Advisor →
          </Link>
        </div>
      ) : null}

      {scenarios.length >= 2 ? (
        <div className="beige-card rounded-2xl p-6">
          <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
            <label className="block text-sm">
              <span className="font-semibold text-[#7c471a]">Scenario A</span>
              <select
                className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                value={leftId}
                onChange={(event) => setLeftId(event.target.value)}
              >
                <option value="">Select Scenario A</option>
                {scenarios.map((scenario) => (
                  <option key={scenario.id} value={scenario.id}>
                    {scenario.name} ({scenario.users} users ·{" "}
                    {scenario.recommendedServiceModel})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={swapScenarios}
              className="rounded-xl border border-[#c4b397] bg-[#f6f1e7] px-3.5 py-2.5 text-xs font-semibold text-[#231f1a] transition hover:border-[#9a5b25] hover:bg-[#f3e4d2]"
            >
              Swap A ↔ B
            </button>

            <label className="block text-sm">
              <span className="font-semibold text-[#245342]">Scenario B</span>
              <select
                className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                value={rightId}
                onChange={(event) => setRightId(event.target.value)}
              >
                <option value="">Select Scenario B</option>
                {scenarios.map((scenario) => (
                  <option key={scenario.id} value={scenario.id}>
                    {scenario.name} ({scenario.users} users ·{" "}
                    {scenario.recommendedServiceModel})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      ) : null}

      {left && right && left.id === right.id ? (
        <p className="rounded-xl border border-[#dfb4b0] bg-[#fbeae8] px-4 py-3 text-sm font-medium text-[#a3332d]">
          Please select two different scenarios to compare.
        </p>
      ) : null}

      {left && right && left.id !== right.id ? (
        <ScenarioComparison left={left} right={right} />
      ) : null}
    </div>
  );
}
