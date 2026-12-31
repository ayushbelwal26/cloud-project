"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
  }));

  return (
    <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5 shadow-sm">
      <h2 className="text-lg font-semibold">24-hour elasticity simulator</h2>
      <p className="mt-1 text-sm text-[#9aabc0]">
        Simulation capacity: {result.capacityLabel} ({result.instanceCapacityRps}{" "}
        requests/second). Scale-up delay: 1 hour. This simulation does not
        guarantee SLA compliance.
      </p>

      <div className="mt-4 h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid stroke="#2a3a52" />
            <XAxis dataKey="hour" tick={{ fontSize: 12, fill: "#9aabc0" }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#9aabc0" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#121a2b",
                border: "1px solid #2a3a52",
                color: "#e8eef7",
              }}
            />
            <Legend wrapperStyle={{ color: "#e8eef7" }} />
            <Line
              type="monotone"
              dataKey="required"
              name="Instances required"
              stroke="#7eb0ea"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="provisioned"
              name="Actual provisioned"
              stroke="#2dd4bf"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="fixed"
              name="Fixed peak provisioning"
              stroke="#fbbf24"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded border border-[#2a3a52] bg-[#172235] p-3">
          <p className="text-sm text-[#9aabc0]">Over-provisioning waste</p>
          <p className="mt-1 text-lg font-semibold">
            {formatPercent(result.overProvisioningWastePercent)}
          </p>
        </div>
        <div className="rounded border border-[#2a3a52] bg-[#172235] p-3">
          <p className="text-sm text-[#9aabc0]">Money saved through scaling</p>
          <p className="mt-1 text-lg font-semibold">{formatInr(result.moneySaved)}</p>
        </div>
        <div className="rounded border border-[#2a3a52] bg-[#172235] p-3">
          <p className="text-sm text-[#9aabc0]">SLA breach hours</p>
          <p className="mt-1 text-lg font-semibold">
            {result.slaBreachHours.length === 0
              ? "None"
              : result.slaBreachHours
                  .map((hour) => String(hour).padStart(2, "0"))
                  .join(", ")}
          </p>
        </div>
      </div>
    </section>
  );
}
