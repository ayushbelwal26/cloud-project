"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatInr } from "@/lib/calculations";
import type { SavedScenario } from "@/types";

function peakTraffic(traffic: number[]): number {
  return Math.max(...traffic);
}

function costOf(scenario: SavedScenario, optionId: string): number {
  return (
    scenario.costBreakdown.options.find((option) => option.id === optionId)
      ?.totalCost ?? 0
  );
}

function deltaBadge(left: number, right: number) {
  const diff = Math.abs(left - right);
  if (left < right) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#f3e4d2] px-2.5 py-0.5 text-xs font-semibold text-[#7c471a]">
        A saves {formatInr(diff)}
      </span>
    );
  }
  if (right < left) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#e3efe9] px-2.5 py-0.5 text-xs font-semibold text-[#245342]">
        B saves {formatInr(diff)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#ede4d3] px-2.5 py-0.5 text-xs font-medium text-[#695e4f]">
      Equal cost
    </span>
  );
}

export function ScenarioComparison({
  left,
  right,
}: {
  left: SavedScenario;
  right: SavedScenario;
}) {
  const rows = [
    {
      label: "Number of users",
      left: String(left.users),
      right: String(right.users),
    },
    {
      label: "Peak traffic (req/s)",
      left: String(peakTraffic(left.traffic)),
      right: String(peakTraffic(right.traffic)),
    },
    {
      label: "Storage (GB)",
      left: String(left.storageGB),
      right: String(right.storageGB),
    },
    {
      label: "Data transfer (GB)",
      left: String(left.dataOutGB),
      right: String(right.dataOutGB),
    },
    {
      label: "Recommended service model",
      left: left.recommendedServiceModel,
      right: right.recommendedServiceModel,
    },
    {
      label: "Recommended deployment model",
      left: left.recommendedDeploymentModel,
      right: right.recommendedDeploymentModel,
    },
  ];

  const costRows = [
    { id: "onDemandIaas", label: "On-demand IaaS" },
    { id: "reservedIaas", label: "Reserved IaaS" },
    { id: "paas", label: "PaaS" },
    { id: "saas", label: "SaaS" },
    { id: "onPremise", label: "On-premise" },
  ];

  const chartData = costRows.map((row) => ({
    name: row.label,
    scenarioA: Math.round(costOf(left, row.id)),
    scenarioB: Math.round(costOf(right, row.id)),
  }));

  return (
    <div className="space-y-6">
      <section className="beige-card rounded-2xl p-6">
        <span className="inline-flex rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#7c471a]">
          Visual Cost Delta
        </span>
        <h2 className="font-display mt-2 text-xl font-semibold text-[#231f1a]">
          Monthly cost comparison chart
        </h2>
        <div className="mt-4 h-72 w-full rounded-xl border border-[#d9ccb6] bg-[#fffdf9] p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid stroke="#e4d8c3" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#695e4f" }} />
              <YAxis tick={{ fontSize: 12, fill: "#695e4f" }} />
              <Tooltip
                formatter={(value) => formatInr(Number(value))}
                contentStyle={{
                  backgroundColor: "#fcf9f2",
                  border: "1px solid #d9ccb6",
                  borderRadius: "10px",
                  color: "#231f1a",
                }}
              />
              <Legend />
              <Bar
                dataKey="scenarioA"
                name={`A: ${left.name}`}
                fill="#9a5b25"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="scenarioB"
                name={`B: ${right.name}`}
                fill="#2f6b56"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="beige-card overflow-x-auto rounded-2xl">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#d9ccb6] bg-[#ede4d3]/80 text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
              <th className="px-4 py-3.5">Metric</th>
              <th className="px-4 py-3.5 text-[#7c471a]">A · {left.name}</th>
              <th className="px-4 py-3.5 text-[#245342]">B · {right.name}</th>
              <th className="px-4 py-3.5">Difference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e4d8c3]">
            {rows.map((row) => (
              <tr key={row.label} className="bg-[#fcf9f2] hover:bg-[#f6f1e7]">
                <td className="px-4 py-3 font-medium text-[#231f1a]">
                  {row.label}
                </td>
                <td className="px-4 py-3 tabular-nums text-[#352f27]">
                  {row.left}
                </td>
                <td className="px-4 py-3 tabular-nums text-[#352f27]">
                  {row.right}
                </td>
                <td className="px-4 py-3 text-[#8c7f6e]">—</td>
              </tr>
            ))}
            {costRows.map((row) => {
              const leftCost = costOf(left, row.id);
              const rightCost = costOf(right, row.id);
              return (
                <tr key={row.id} className="bg-[#fcf9f2] hover:bg-[#f6f1e7]">
                  <td className="px-4 py-3 font-semibold text-[#231f1a]">
                    {row.label} monthly cost
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums text-[#231f1a]">
                    {formatInr(leftCost)}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums text-[#231f1a]">
                    {formatInr(rightCost)}
                  </td>
                  <td className="px-4 py-3">
                    {deltaBadge(leftCost, rightCost)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
