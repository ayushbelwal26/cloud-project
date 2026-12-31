"use client";

import Link from "next/link";
import { useState } from "react";
import { EstimateResults } from "@/components/EstimateResults";
import {
  WorkloadForm,
  defaultFormValues,
  toWorkloadPayload,
  type WorkloadFormValues,
} from "@/components/WorkloadForm";
import { apiUrl } from "@/lib/api";
import type { EstimateResult, ValidationIssue } from "@/types";

function issuesToMap(issues: ValidationIssue[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of issues) {
    if (!map[issue.field]) {
      map[issue.field] = issue.message;
    }
    if (issue.field.startsWith("traffic") && !map.traffic) {
      map.traffic = issue.message;
    }
  }
  return map;
}

function validateLocally(values: WorkloadFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const users = Number(values.users);
  const storage = Number(values.storageGB);
  const transfer = Number(values.dataOutGB);

  if (values.users.trim() === "" || !Number.isFinite(users)) {
    errors.users = "Number of users is required.";
  } else if (users <= 0) {
    errors.users = "Number of users must be greater than zero.";
  } else if (!Number.isInteger(users)) {
    errors.users = "Number of users must be a whole number.";
  }

  if (values.storageGB.trim() === "" || !Number.isFinite(storage)) {
    errors.storageGB = "Storage requirement is required.";
  } else if (storage < 0) {
    errors.storageGB = "Storage cannot be negative.";
  }

  if (values.dataOutGB.trim() === "" || !Number.isFinite(transfer)) {
    errors.dataOutGB = "Monthly outgoing data transfer is required.";
  } else if (transfer < 0) {
    errors.dataOutGB = "Data transfer cannot be negative.";
  }

  if (values.osControl === "") {
    errors.osControl = "Please choose whether OS-level control is required.";
  }
  if (values.campusData === "") {
    errors.campusData = "Please choose whether data must stay on campus.";
  }

  if (values.trafficTemplate === "custom") {
    if (values.customTraffic.length !== 24) {
      errors.traffic = "Custom traffic must contain exactly 24 hourly values.";
    } else {
      const invalid = values.customTraffic.some((value) => {
        const parsed = Number(value);
        return value.trim() === "" || !Number.isFinite(parsed) || parsed < 0;
      });
      if (invalid) {
        errors.traffic =
          "Custom traffic must contain exactly 24 non-negative numeric values.";
      }
    }
  }

  return errors;
}

export function WorkloadAdvisor() {
  const [values, setValues] = useState<WorkloadFormValues>(defaultFormValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [scenarioName, setScenarioName] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [savedUrl, setSavedUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  async function analyze() {
    const localErrors = validateLocally(values);
    setErrors(localErrors);
    setApiError("");
    setSaveMessage("");
    setSaveError("");
    setSavedUrl("");
    setCopied(false);

    if (Object.keys(localErrors).length > 0) {
      setResult(null);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(apiUrl("/api/estimate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toWorkloadPayload(values)),
      });
      const data = await response.json();
      if (!response.ok) {
        if (Array.isArray(data.issues)) {
          setErrors(issuesToMap(data.issues));
        }
        setApiError(data.error || "The workload could not be analysed.");
        setResult(null);
        return;
      }
      setResult(data as EstimateResult);
    } catch {
      setApiError("Could not reach the estimate API. Please try again.");
      setResult(null);
    } finally {
      setSubmitting(false);
    }
  }

  async function saveScenario() {
    if (!result) {
      return;
    }
    setSaving(true);
    setSaveMessage("");
    setSaveError("");
    setSavedUrl("");
    setCopied(false);
    try {
      const response = await fetch(apiUrl("/api/scenarios"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: scenarioName,
          ...result.input,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSaveError(data.error || "The scenario could not be saved.");
        return;
      }
      setSaveMessage("Scenario saved to Neon PostgreSQL.");
      setSavedUrl(data.url);
    } catch {
      setSaveError("Could not reach the save API. The scenario was not saved.");
    } finally {
      setSaving(false);
    }
  }

  async function copyShareableUrl() {
    if (!savedUrl) return;
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${savedUrl}`
        : savedUrl;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
  }

  return (
    <div className="space-y-8">
      <WorkloadForm
        values={values}
        errors={errors}
        submitting={submitting}
        onChange={setValues}
        onSubmit={analyze}
      />

      {apiError ? (
        <div
          role="alert"
          className="rounded-xl border border-[#dfb4b0] bg-[#fbeae8] px-4 py-3 text-sm font-medium text-[#a3332d]"
        >
          {apiError}
        </div>
      ) : null}

      {result ? (
        <div className="space-y-8">
          <EstimateResults result={result} />

          <section className="beige-card rounded-2xl p-6 sm:p-7">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="flex-1">
                <span className="inline-flex rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#2f6b56]">
                  Cloud Persistence
                </span>
                <h2 className="font-display mt-2 text-xl font-semibold text-[#231f1a]">
                  Save scenario for sharing &amp; comparison
                </h2>
                <p className="mt-1 text-sm text-[#695e4f]">
                  Persist this workload in PostgreSQL to generate a permanent{" "}
                  <code className="rounded bg-[#ede4d3] px-1.5 py-0.5 font-mono text-xs">
                    /scenario/&#123;id&#125;
                  </code>{" "}
                  link and compare it side-by-side.
                </p>

                <label className="mt-4 block max-w-lg text-sm">
                  <span className="font-semibold text-[#231f1a]">
                    Scenario name
                  </span>
                  <input
                    className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                    placeholder="e.g. ABES ERP Baseline - Autumn Sem"
                    value={scenarioName}
                    onChange={(event) => setScenarioName(event.target.value)}
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={saveScenario}
                  disabled={saving}
                  className="rounded-xl bg-[#2f6b56] px-5 py-2.5 text-sm font-semibold text-[#fcf9f2] shadow-xs transition hover:bg-[#245342] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Scenario"}
                </button>
                <Link
                  href="/compare"
                  className="rounded-xl border border-[#c4b397] bg-[#fffdf9] px-4 py-2.5 text-sm font-semibold text-[#231f1a] transition hover:border-[#9a5b25] hover:bg-[#f3e4d2]"
                >
                  Compare Saved Scenarios
                </Link>
              </div>
            </div>

            {saveMessage && savedUrl ? (
              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#b7d6c9] bg-[#e3efe9] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#245342]">
                    {saveMessage}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[#2f6b56]">
                    {savedUrl}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={copyShareableUrl}
                    className="rounded-lg border border-[#96c0ae] bg-[#fcf9f2] px-3 py-1.5 text-xs font-semibold text-[#245342] transition hover:bg-white"
                  >
                    {copied ? "Copied link" : "Copy link"}
                  </button>
                  <Link
                    href={savedUrl}
                    className="rounded-lg bg-[#2f6b56] px-3 py-1.5 text-xs font-semibold text-[#fcf9f2] transition hover:bg-[#245342]"
                  >
                    Open scenario →
                  </Link>
                </div>
              </div>
            ) : null}

            {saveError ? (
              <p className="mt-3 rounded-xl border border-[#dfb4b0] bg-[#fbeae8] px-3.5 py-2.5 text-sm font-medium text-[#a3332d]">
                {saveError}
              </p>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
}
