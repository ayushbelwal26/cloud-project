"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatInr, formatPercent } from "@/lib/calculations";
import type { ElasticityResult } from "@/types";

export function ElasticityChart({ result }: { result: ElasticityResult }) {
  const chartData = result.hours.map((row) => ({
    hour: row.label.replace("Hour ", ""),
    required: row.requiredInstances,
    provisioned: row.provisionedInstances,
    fixed: row.fixedInstances,
    requests: row.requests,
    slaBreach: row.slaBreach,
  }));

  const breachSet = new Set(result.slaBreachHours);

  return (
    <section className="beige-card rounded-2xl p-6 sm:p-7">
      <div className="flex flex-col gap-3 border-b border-[#e4d8c3] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#2f6b56]">
            24-Hour Scaling Simulation
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold text-[#231f1a]">
            Elasticity &amp; SLA breach simulator
          </h2>
          <p className="mt-1 text-sm text-[#695e4f]">
            Baseline:{" "}
            <strong className="text-[#231f1a]">{result.capacityLabel}</strong> (
            {result.instanceCapacityRps} req/s @ ₹{result.hourlyPrice}/hr) ·
            Scale-up delay: <strong className="text-[#231f1a]">1 hour</strong>
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
            result.slaBreachHours.length === 0
              ? "border-[#b7d6c9] bg-[#e3efe9] text-[#245342]"
              : "border-[#dfb4b0] bg-[#fbeae8] text-[#a3332d]"
          }`}
        >
          <span>
            {result.slaBreachHours.length === 0
              ? "0 SLA Breach Hours"
              : `${result.slaBreachHours.length} SLA Breach Hour(s)`}
          </span>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-[#d9ccb6] bg-[#fffdf9] p-4">
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid stroke="#e4d8c3" strokeDasharray="3 3" />
              {chartData.map((row) =>
                breachSet.has(Number(row.hour)) ? (
                  <ReferenceArea
                    key={row.hour}
                    x1={row.hour}
                    x2={row.hour}
                    fill="#a3332d"
                    fillOpacity={0.14}
                    strokeOpacity={0}
                  />
                ) : null,
              )}
              <XAxis
                dataKey="hour"
                tick={{ fontSize: 12, fill: "#695e4f" }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#695e4f" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fcf9f2",
                  border: "1px solid #d9ccb6",
                  borderRadius: "10px",
                  color: "#231f1a",
                }}
              />
              <Legend wrapperStyle={{ color: "#231f1a" }} />
              <Line
                type="stepAfter"
                dataKey="required"
                name="Instances required"
                stroke="#9a5b25"
                strokeWidth={2.5}
                dot={{ r: 2.5 }}
              />
              <Line
                type="stepAfter"
                dataKey="provisioned"
                name="Actual provisioned (1h delay)"
                stroke="#2f6b56"
                strokeWidth={2.5}
                dot={{ r: 2.5 }}
              />
              <Line
                type="monotone"
                dataKey="fixed"
                name="Fixed peak provisioning"
                stroke="#8c7f6e"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-[#695e4f]">
          Shaded vertical bands mark SLA breach hours where incoming traffic
          exceeded 70% usable capacity of provisioned instances due to the
          1-hour scale-up delay.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-4">
          <p className="text-xs font-medium text-[#695e4f]">
            Over-provisioning waste
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#231f1a]">
            {formatPercent(result.overProvisioningWastePercent)}
          </p>
          <p className="mt-1 text-[11px] text-[#695e4f]">
            Idle capacity under fixed peak provisioning
          </p>
        </div>

        <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-4">
          <p className="text-xs font-medium text-[#695e4f]">
            24h scaling savings
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#2f6b56]">
            {formatInr(result.moneySaved)}
          </p>
          <p className="mt-1 text-[11px] text-[#695e4f]">
            {result.fixedInstanceHours} fixed vs {result.actualInstanceHours}{" "}
            provisioned inst-hrs
          </p>
        </div>

        <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-4">
          <p className="text-xs font-medium text-[#695e4f]">
            Required instance-hours
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#231f1a]">
            {result.requiredInstanceHours}
          </p>
          <p className="mt-1 text-[11px] text-[#695e4f]">
            Ideal demand across 24 hours
          </p>
        </div>

        <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-4">
          <p className="text-xs font-medium text-[#695e4f]">SLA breach hours</p>
          {result.slaBreachHours.length === 0 ? (
            <p className="mt-1 text-2xl font-semibold text-[#2f6b56]">None</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.slaBreachHours.map((hour) => (
                <span
                  key={hour}
                  className="rounded-md border border-[#dfb4b0] bg-[#fbeae8] px-2 py-0.5 font-mono text-xs font-semibold text-[#a3332d]"
                >
                  {String(hour).padStart(2, "0")}:00
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
