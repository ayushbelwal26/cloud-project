"use client";

import { TRAFFIC_TEMPLATES } from "@/config/cloud-config";
import type { TrafficTemplateId, WorkloadInput } from "@/types";

export interface WorkloadFormValues {
  users: string;
  trafficTemplate: TrafficTemplateId;
  customTraffic: string[];
  storageGB: string;
  dataOutGB: string;
  osControl: "yes" | "no" | "";
  campusData: "yes" | "no" | "";
}

interface WorkloadFormProps {
  values: WorkloadFormValues;
  errors: Record<string, string>;
  submitting: boolean;
  onChange: (values: WorkloadFormValues) => void;
  onSubmit: () => void;
}

const emptyCustomTraffic = Array.from({ length: 24 }, () => "");

export function defaultFormValues(): WorkloadFormValues {
  return {
    users: "",
    trafficTemplate: "college-erp",
    customTraffic: emptyCustomTraffic,
    storageGB: "",
    dataOutGB: "",
    osControl: "",
    campusData: "",
  };
}

export function trafficFromForm(values: WorkloadFormValues): number[] {
  if (values.trafficTemplate === "college-erp") {
    return [...TRAFFIC_TEMPLATES["college-erp"].traffic];
  }
  if (values.trafficTemplate === "food-delivery") {
    return [...TRAFFIC_TEMPLATES["food-delivery"].traffic];
  }
  return values.customTraffic.map((value) => Number(value));
}

export function toWorkloadPayload(values: WorkloadFormValues): WorkloadInput {
  return {
    users: Number(values.users),
    trafficTemplate: values.trafficTemplate,
    traffic: trafficFromForm(values),
    storageGB: Number(values.storageGB),
    dataOutGB: Number(values.dataOutGB),
    osControl: values.osControl === "yes",
    campusData: values.campusData === "yes",
  };
}

export function WorkloadForm({
  values,
  errors,
  submitting,
  onChange,
  onSubmit,
}: WorkloadFormProps) {
  const displayedTraffic =
    values.trafficTemplate === "custom"
      ? values.customTraffic
      : trafficFromForm(values).map(String);

  function update<K extends keyof WorkloadFormValues>(
    key: K,
    value: WorkloadFormValues[K],
  ) {
    onChange({ ...values, [key]: value });
  }

  function updateHour(index: number, value: string) {
    const next = [...values.customTraffic];
    next[index] = value;
    update("customTraffic", next);
  }

  return (
    <form
      className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5 shadow-sm"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <h2 className="text-lg font-semibold">Workload details</h2>
      <p className="mt-1 text-sm text-[#9aabc0]">
        Enter the workload, then analyse it against the ABES Cloud rate card.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Number of users</span>
          <input
            className="mt-1 w-full rounded border border-[#2a3a52] px-3 py-2"
            type="number"
            min="1"
            step="1"
            value={values.users}
            onChange={(event) => update("users", event.target.value)}
          />
          {errors.users ? (
            <span className="mt-1 block text-sm text-[#fca5a5]">{errors.users}</span>
          ) : null}
        </label>

        <label className="block text-sm">
          <span className="font-medium">Traffic template</span>
          <select
            className="mt-1 w-full rounded border border-[#2a3a52] px-3 py-2"
            value={values.trafficTemplate}
            onChange={(event) =>
              update("trafficTemplate", event.target.value as TrafficTemplateId)
            }
          >
            <option value="college-erp">College ERP</option>
            <option value="food-delivery">Food Delivery</option>
            <option value="custom">Custom</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium">Storage requirement (GB)</span>
          <input
            className="mt-1 w-full rounded border border-[#2a3a52] px-3 py-2"
            type="number"
            min="0"
            step="any"
            value={values.storageGB}
            onChange={(event) => update("storageGB", event.target.value)}
          />
          {errors.storageGB ? (
            <span className="mt-1 block text-sm text-[#fca5a5]">{errors.storageGB}</span>
          ) : null}
        </label>

        <label className="block text-sm">
          <span className="font-medium">Monthly outgoing data transfer (GB)</span>
          <input
            className="mt-1 w-full rounded border border-[#2a3a52] px-3 py-2"
            type="number"
            min="0"
            step="any"
            value={values.dataOutGB}
            onChange={(event) => update("dataOutGB", event.target.value)}
          />
          {errors.dataOutGB ? (
            <span className="mt-1 block text-sm text-[#fca5a5]">{errors.dataOutGB}</span>
          ) : null}
        </label>

        <fieldset className="text-sm">
          <legend className="font-medium">OS-level control required?</legend>
          <div className="mt-2 flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="osControl"
                checked={values.osControl === "yes"}
                onChange={() => update("osControl", "yes")}
              />
              Yes
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="osControl"
                checked={values.osControl === "no"}
                onChange={() => update("osControl", "no")}
              />
              No
            </label>
          </div>
          {errors.osControl ? (
            <span className="mt-1 block text-sm text-[#fca5a5]">{errors.osControl}</span>
          ) : null}
        </fieldset>

        <fieldset className="text-sm">
          <legend className="font-medium">Must data stay on campus?</legend>
          <div className="mt-2 flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="campusData"
                checked={values.campusData === "yes"}
                onChange={() => update("campusData", "yes")}
              />
              Yes
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="campusData"
                checked={values.campusData === "no"}
                onChange={() => update("campusData", "no")}
              />
              No
            </label>
          </div>
          {errors.campusData ? (
            <span className="mt-1 block text-sm text-[#fca5a5]">{errors.campusData}</span>
          ) : null}
        </fieldset>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-medium">24-hour traffic curve (requests/second)</h3>
        <p className="mt-1 text-sm text-[#9aabc0]">
          Predefined templates fill these values automatically. Custom traffic needs
          exactly 24 non-negative numbers.
        </p>
        {errors.traffic ? (
          <p className="mt-2 text-sm text-[#fca5a5]">{errors.traffic}</p>
        ) : null}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {displayedTraffic.map((value, index) => (
            <label key={index} className="text-xs">
              <span className="font-medium">
                Hour {String(index).padStart(2, "0")}
              </span>
              <input
                className="mt-1 w-full rounded border border-[#2a3a52] px-2 py-1"
                type="number"
                min="0"
                step="any"
                value={value}
                readOnly={values.trafficTemplate !== "custom"}
                onChange={(event) => updateHour(index, event.target.value)}
              />
            </label>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 rounded bg-[#2b6cb0] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {submitting ? "Analysing..." : "Analyze Workload"}
      </button>
    </form>
  );
}
