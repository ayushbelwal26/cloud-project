"use client";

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
        setScenarios(data.scenarios as SavedScenario[]);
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

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-semibold tracking-tight">Compare scenarios</h1>
        <p className="mt-2 text-[#9aabc0]">
          Select two saved scenarios to compare workload inputs, recommendations
          and monthly costs.
        </p>
      </section>

      {loading ? <p className="text-sm text-[#9aabc0]">Loading saved scenarios...</p> : null}
      {error ? (
        <p className="rounded border border-[#7f1d1d] bg-[#3a1d1d] px-4 py-3 text-sm text-[#fecaca]">
          {error}
        </p>
      ) : null}

      {!loading && !error && scenarios.length < 2 ? (
        <p className="rounded border border-[#2a3a52] bg-[#121a2b] px-4 py-3 text-sm">
          At least two saved scenarios are required for comparison. Analyse a
          workload and use Save Scenario first.
        </p>
      ) : null}

      {scenarios.length >= 2 ? (
        <div className="grid gap-4 rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5 sm:grid-cols-2">
          <label className="text-sm">
            <span className="font-medium">Scenario A</span>
            <select
              className="mt-1 w-full rounded border border-[#2a3a52] px-3 py-2"
              value={leftId}
              onChange={(event) => setLeftId(event.target.value)}
            >
              <option value="">Select a scenario</option>
              {scenarios.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  {scenario.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="font-medium">Scenario B</span>
            <select
              className="mt-1 w-full rounded border border-[#2a3a52] px-3 py-2"
              value={rightId}
              onChange={(event) => setRightId(event.target.value)}
            >
              <option value="">Select a scenario</option>
              {scenarios.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  {scenario.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {left && right && left.id === right.id ? (
        <p className="text-sm text-[#fca5a5]">Please select two different scenarios.</p>
      ) : null}

      {left && right && left.id !== right.id ? (
        <ScenarioComparison left={left} right={right} />
      ) : null}
    </div>
  );
}
