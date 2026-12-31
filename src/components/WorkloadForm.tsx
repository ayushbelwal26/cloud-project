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

const PRESETS: {
  label: string;
  hint: string;
  values: WorkloadFormValues;
}[] = [
  {
    label: "College ERP",
    hint: "800 users · PaaS Public",
    values: {
      users: "800",
      trafficTemplate: "college-erp",
      customTraffic: emptyCustomTraffic,
      storageGB: "120",
      dataOutGB: "250",
      osControl: "no",
      campusData: "no",
    },
  },
  {
    label: "Food Delivery Startup",
    hint: "1,500 users · Burst peak",
    values: {
      users: "1500",
      trafficTemplate: "food-delivery",
      customTraffic: emptyCustomTraffic,
      storageGB: "300",
      dataOutGB: "600",
      osControl: "no",
      campusData: "no",
    },
  },
  {
    label: "Campus Research Lab",
    hint: "350 users · IaaS Private",
    values: {
      users: "350",
      trafficTemplate: "college-erp",
      customTraffic: emptyCustomTraffic,
      storageGB: "500",
      dataOutGB: "80",
      osControl: "yes",
      campusData: "yes",
    },
  },
];

const TEMPLATE_CARDS: {
  id: TrafficTemplateId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "college-erp",
    title: "College ERP",
    subtitle: "Daytime academic peak (230 req/s)",
  },
  {
    id: "food-delivery",
    title: "Food Delivery",
    subtitle: "Afternoon/evening surge (270 req/s)",
  },
  {
    id: "custom",
    title: "Custom 24h Curve",
    subtitle: "Enter all 24 hourly req/s values",
  },
];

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

  const numericTraffic = displayedTraffic.map((item) => {
    const n = Number(item);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  });
  const previewPeak = Math.max(...numericTraffic, 0);
  const previewAvg =
    numericTraffic.reduce((sum, n) => sum + n, 0) /
    (numericTraffic.length || 1);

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

  function fillCustomFromTemplate(templateId: "college-erp" | "food-delivery") {
    onChange({
      ...values,
      trafficTemplate: "custom",
      customTraffic: TRAFFIC_TEMPLATES[templateId].traffic.map(String),
    });
  }

  return (
    <form
      className="beige-card rounded-2xl p-6 sm:p-7"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="flex flex-col gap-4 border-b border-[#e4d8c3] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#7c471a]">
            Step 1 · Workload Specification
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#231f1a]">
            Configure workload profile
          </h2>
          <p className="mt-1 text-sm text-[#695e4f]">
            Provide user volume, 24-hour request profile, storage, transfer, and
            governance rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#695e4f]">Quick fill:</span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset.values)}
              title={preset.hint}
              className="rounded-full border border-[#d9ccb6] bg-[#fffdf9] px-3 py-1.5 text-xs font-medium text-[#231f1a] transition hover:border-[#9a5b25] hover:bg-[#f3e4d2]"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onChange(defaultFormValues())}
            className="rounded-full px-2.5 py-1.5 text-xs font-medium text-[#695e4f] transition hover:bg-[#ede4d3] hover:text-[#231f1a]"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="font-semibold text-[#231f1a]">Number of users</span>
          <span className="mt-0.5 block text-xs text-[#695e4f]">
            Used for SaaS per-user pricing
          </span>
          <input
            className="mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums transition"
            type="number"
            min="1"
            step="1"
            placeholder="e.g. 800"
            value={values.users}
            onChange={(event) => update("users", event.target.value)}
          />
          {errors.users ? (
            <span className="mt-1.5 block text-xs font-medium text-[#a3332d]">
              {errors.users}
            </span>
          ) : null}
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#231f1a]">
            Storage requirement (GB)
          </span>
          <span className="mt-0.5 block text-xs text-[#695e4f]">
            Billed at ₹2 / GB-month
          </span>
          <input
            className="mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums transition"
            type="number"
            min="0"
            step="any"
            placeholder="e.g. 100"
            value={values.storageGB}
            onChange={(event) => update("storageGB", event.target.value)}
          />
          {errors.storageGB ? (
            <span className="mt-1.5 block text-xs font-medium text-[#a3332d]">
              {errors.storageGB}
            </span>
          ) : null}
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#231f1a]">
            Monthly data transfer out (GB)
          </span>
          <span className="mt-0.5 block text-xs text-[#695e4f]">
            Billed at ₹5 / GB egress
          </span>
          <input
            className="mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums transition"
            type="number"
            min="0"
            step="any"
            placeholder="e.g. 200"
            value={values.dataOutGB}
            onChange={(event) => update("dataOutGB", event.target.value)}
          />
          {errors.dataOutGB ? (
            <span className="mt-1.5 block text-xs font-medium text-[#a3332d]">
              {errors.dataOutGB}
            </span>
          ) : null}
        </label>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <fieldset className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7]/70 p-4 text-sm">
          <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
            OS-level control required?
          </legend>
          <p className="mt-1 text-xs text-[#695e4f]">
            Determines whether you need raw VM control (IaaS) or managed runtime
            (PaaS).
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {(
              [
                {
                  val: "yes",
                  title: "Yes, need OS access",
                  sub: "Favors IaaS",
                },
                {
                  val: "no",
                  title: "No, managed runtime",
                  sub: "Favors PaaS",
                },
              ] as const
            ).map((option) => {
              const selected = values.osControl === option.val;
              return (
                <label
                  key={option.val}
                  className={`cursor-pointer rounded-lg border px-3 py-2.5 transition ${
                    selected
                      ? "border-[#9a5b25] bg-[#f3e4d2] text-[#231f1a] shadow-xs"
                      : "border-[#d9ccb6] bg-[#fffdf9] text-[#574d40] hover:border-[#c4b397]"
                  }`}
                >
                  <input
                    type="radio"
                    name="osControl"
                    className="sr-only"
                    checked={selected}
                    onChange={() => update("osControl", option.val)}
                  />
                  <span className="block text-xs font-semibold">
                    {option.title}
                  </span>
                  <span className="block text-[11px] text-[#695e4f]">
                    {option.sub}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.osControl ? (
            <span className="mt-2 block text-xs font-medium text-[#a3332d]">
              {errors.osControl}
            </span>
          ) : null}
        </fieldset>

        <fieldset className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7]/70 p-4 text-sm">
          <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
            Must data stay on campus?
          </legend>
          <p className="mt-1 text-xs text-[#695e4f]">
            Governs deployment residency between Private Cloud and Public Cloud.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {(
              [
                {
                  val: "yes",
                  title: "Yes, campus only",
                  sub: "Private Cloud",
                },
                {
                  val: "no",
                  title: "No, cloud hosted",
                  sub: "Public Cloud",
                },
              ] as const
            ).map((option) => {
              const selected = values.campusData === option.val;
              return (
                <label
                  key={option.val}
                  className={`cursor-pointer rounded-lg border px-3 py-2.5 transition ${
                    selected
                      ? "border-[#2f6b56] bg-[#e3efe9] text-[#231f1a] shadow-xs"
                      : "border-[#d9ccb6] bg-[#fffdf9] text-[#574d40] hover:border-[#c4b397]"
                  }`}
                >
                  <input
                    type="radio"
                    name="campusData"
                    className="sr-only"
                    checked={selected}
                    onChange={() => update("campusData", option.val)}
                  />
                  <span className="block text-xs font-semibold">
                    {option.title}
                  </span>
                  <span className="block text-[11px] text-[#695e4f]">
                    {option.sub}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.campusData ? (
            <span className="mt-2 block text-xs font-medium text-[#a3332d]">
              {errors.campusData}
            </span>
          ) : null}
        </fieldset>
      </div>

      <div className="mt-6 rounded-xl border border-[#d9ccb6] bg-[#f6f1e7]/65 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#231f1a]">
              24-hour traffic curve (requests / second)
            </h3>
            <p className="mt-0.5 text-xs text-[#695e4f]">
              Select a predefined workload curve or customize all 24 hourly
              slots.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span className="rounded-full border border-[#d9ccb6] bg-[#fffdf9] px-3 py-1 font-medium text-[#231f1a]">
              Peak: <strong>{previewPeak}</strong> req/s
            </span>
            <span className="rounded-full border border-[#d9ccb6] bg-[#fffdf9] px-3 py-1 font-medium text-[#695e4f]">
              Avg: <strong>{previewAvg.toFixed(0)}</strong> req/s
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {TEMPLATE_CARDS.map((card) => {
            const active = values.trafficTemplate === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => update("trafficTemplate", card.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                  active
                    ? "border-[#9a5b25] bg-[#fcf9f2] shadow-xs ring-1 ring-[#9a5b25]/25"
                    : "border-[#d9ccb6] bg-[#ede4d3]/55 hover:bg-[#fcf9f2]"
                }`}
              >
                <span className="block text-sm font-semibold text-[#231f1a]">
                  {card.title}
                </span>
                <span className="mt-0.5 block text-xs text-[#695e4f]">
                  {card.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live 24-hour visual sparkline bars */}
        <div
          className="mt-4 rounded-xl border border-[#d9ccb6] bg-[#fcf9f2] p-3.5"
          aria-label="24-hour traffic curve preview"
        >
          <div className="flex h-20 items-end gap-1">
            {numericTraffic.map((val, hour) => {
              const heightPct =
                previewPeak > 0 ? Math.max(6, (val / previewPeak) * 100) : 6;
              const isPeak = previewPeak > 0 && val === previewPeak;
              return (
                <div
                  key={hour}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  title={`Hour ${String(hour).padStart(2, "0")}: ${val} req/s`}
                >
                  <div
                    className={`w-full rounded-t-sm transition-all duration-200 ${
                      isPeak
                        ? "bg-[#9a5b25]"
                        : "bg-[#c89f72] group-hover:bg-[#9a5b25]"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] font-medium text-[#695e4f] tabular-nums">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
        </div>

        {values.trafficTemplate === "custom" ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#695e4f]">Seed custom values from:</span>
            <button
              type="button"
              onClick={() => fillCustomFromTemplate("college-erp")}
              className="rounded-full border border-[#d9ccb6] bg-[#fffdf9] px-2.5 py-1 font-medium text-[#231f1a] hover:border-[#9a5b25]"
            >
              College ERP curve
            </button>
            <button
              type="button"
              onClick={() => fillCustomFromTemplate("food-delivery")}
              className="rounded-full border border-[#d9ccb6] bg-[#fffdf9] px-2.5 py-1 font-medium text-[#231f1a] hover:border-[#9a5b25]"
            >
              Food Delivery curve
            </button>
          </div>
        ) : null}

        {errors.traffic ? (
          <p className="mt-2.5 text-xs font-medium text-[#a3332d]">
            {errors.traffic}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-8">
          {displayedTraffic.map((value, index) => (
            <label key={index} className="text-xs">
              <span className="block font-medium text-[#695e4f] tabular-nums">
                {String(index).padStart(2, "0")}:00
              </span>
              <input
                className="mt-1 w-full rounded-lg border px-2 py-1.5 text-xs tabular-nums"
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

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#695e4f]">
          Target utilisation <strong>70%</strong> · Minimum{" "}
          <strong>1 instance</strong> · Scale-up delay <strong>1 hour</strong>
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9a5b25] px-6 py-3 text-sm font-semibold text-[#fcf9f2] shadow-sm transition hover:bg-[#7c471a] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#fcf9f2]/40 border-t-[#fcf9f2]" />
              Analysing Workload...
            </>
          ) : (
            <>Analyze Workload &amp; Estimate Costs</>
          )}
        </button>
      </div>
    </form>
  );
}
