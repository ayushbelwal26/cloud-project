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

function lowerLabel(left: number, right: number): string {
  if (left < right) {
    return "Scenario A has the lower cost";
  }
  if (right < left) {
    return "Scenario B has the lower cost";
  }
  return "Both scenarios have the same cost";
}

export function ScenarioComparison({
  left,
  right,
}: {
  left: SavedScenario;
  right: SavedScenario;
}) {
  const rows = [
    { label: "Number of users", left: String(left.users), right: String(right.users) },
    {
      label: "Peak traffic (requests/second)",
      left: String(peakTraffic(left.traffic)),
      right: String(peakTraffic(right.traffic)),
    },
    { label: "Storage (GB)", left: String(left.storageGB), right: String(right.storageGB) },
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
    { id: "onDemandIaas", label: "Monthly on-demand IaaS cost" },
    { id: "reservedIaas", label: "Reserved IaaS cost" },
    { id: "paas", label: "PaaS cost" },
    { id: "saas", label: "SaaS cost" },
    { id: "onPremise", label: "On-premise cost" },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-[#2a3a52] bg-[#121a2b] shadow-sm">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[#2a3a52] bg-[#172235]">
            <th className="px-3 py-2 font-medium">Metric</th>
            <th className="px-3 py-2 font-medium">{left.name}</th>
            <th className="px-3 py-2 font-medium">{right.name}</th>
            <th className="px-3 py-2 font-medium">Lower cost</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-[#2a3a52]">
              <td className="px-3 py-2 font-medium">{row.label}</td>
              <td className="px-3 py-2">{row.left}</td>
              <td className="px-3 py-2">{row.right}</td>
              <td className="px-3 py-2 text-[#9aabc0]">—</td>
            </tr>
          ))}
          {costRows.map((row) => {
            const leftCost = costOf(left, row.id);
            const rightCost = costOf(right, row.id);
            return (
              <tr key={row.id} className="border-b border-[#2a3a52]">
                <td className="px-3 py-2 font-medium">{row.label}</td>
                <td className="px-3 py-2">{formatInr(leftCost)}</td>
                <td className="px-3 py-2">{formatInr(rightCost)}</td>
                <td className="px-3 py-2">{lowerLabel(leftCost, rightCost)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
