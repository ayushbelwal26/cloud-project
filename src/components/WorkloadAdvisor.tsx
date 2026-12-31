"use client";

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
  const [saving, setSaving] = useState(false);

  async function analyze() {
    const localErrors = validateLocally(values);
    setErrors(localErrors);
    setApiError("");
    setSaveMessage("");
    setSaveError("");
    setSavedUrl("");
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
      setSaveMessage("Scenario saved successfully.");
      setSavedUrl(data.url);
    } catch {
      setSaveError("Could not reach the save API. The scenario was not saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <WorkloadForm
        values={values}
        errors={errors}
        submitting={submitting}
        onChange={setValues}
        onSubmit={analyze}
      />

      {apiError ? (
        <p className="rounded border border-[#7f1d1d] bg-[#3a1d1d] px-4 py-3 text-sm text-[#fecaca]">
          {apiError}
        </p>
      ) : null}

      {result ? (
        <>
          <EstimateResults result={result} />
          <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Save scenario</h2>
            <p className="mt-1 text-sm text-[#9aabc0]">
              Saved scenarios are stored in PostgreSQL and can be opened later
              from a shareable URL.
            </p>
            <label className="mt-4 block text-sm">
              <span className="font-medium">Scenario name</span>
              <input
                className="mt-1 w-full rounded border border-[#2a3a52] px-3 py-2"
                value={scenarioName}
                onChange={(event) => setScenarioName(event.target.value)}
              />
            </label>
            <button
              type="button"
              onClick={saveScenario}
              disabled={saving}
              className="mt-4 rounded bg-[#2b6cb0] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Scenario"}
            </button>
            {saveMessage ? (
              <p className="mt-3 text-sm text-[#86efac]">{saveMessage}</p>
            ) : null}
            {savedUrl ? (
              <p className="mt-2 text-sm">
                Shareable URL:{" "}
                <a className="text-[#7eb0ea] underline" href={savedUrl}>
                  {savedUrl}
                </a>
              </p>
            ) : null}
            {saveError ? (
              <p className="mt-3 text-sm text-[#fca5a5]">{saveError}</p>
            ) : null}
          </section>
        </>
      ) : null}
    </div>
  );
}
