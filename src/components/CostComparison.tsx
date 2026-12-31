import { formatInr } from "@/lib/calculations";
import type { CostBreakdown, ServiceModel } from "@/types";

function isRecommendedRow(serviceModel: ServiceModel, optionId: string): boolean {
  if (serviceModel === "IaaS") {
    return optionId === "onDemandIaas" || optionId === "reservedIaas";
  }
  return optionId === "paas";
}

export function CostComparison({
  costs,
  serviceModel,
}: {
  costs: CostBreakdown;
  serviceModel: ServiceModel;
}) {
  return (
    <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Monthly cost comparison</h2>
      <p className="mt-1 text-sm text-[#9aabc0]">
        Billing month: 30 days (720 hours). Peak traffic: {costs.peakRequests}{" "}
        requests/second. IaaS sizing: {costs.iaasSizing.instances} ×{" "}
        {costs.iaasSizing.vmLabel}.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#2a3a52] bg-[#172235]">
              <th className="px-3 py-2 font-medium">Option</th>
              <th className="px-3 py-2 font-medium">Compute</th>
              <th className="px-3 py-2 font-medium">Storage</th>
              <th className="px-3 py-2 font-medium">Data transfer</th>
              <th className="px-3 py-2 font-medium">Total monthly cost</th>
            </tr>
          </thead>
          <tbody>
            {costs.options.map((option) => {
              const highlighted = isRecommendedRow(serviceModel, option.id);
              return (
                <tr
                  key={option.id}
                  className={`border-b border-[#2a3a52] ${
                    highlighted ? "bg-[#1a3358]" : "bg-[#121a2b]"
                  }`}
                >
                  <td className="px-3 py-3 align-top">
                    <div className="font-medium">{option.label}</div>
                    <div className="mt-1 text-xs text-[#9aabc0]">{option.notes}</div>
                    {highlighted ? (
                      <div className="mt-1 text-xs font-medium text-[#7eb0ea]">
                        Matches recommended service model
                      </div>
                    ) : null}
                  </td>
                  <td className="px-3 py-3">{formatInr(option.computeCost)}</td>
                  <td className="px-3 py-3">{formatInr(option.storageCost)}</td>
                  <td className="px-3 py-3">{formatInr(option.transferCost)}</td>
                  <td className="px-3 py-3 font-semibold">
                    {formatInr(option.totalCost)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-[#9aabc0]">{costs.onPremiseStorageNote}</p>
    </section>
  );
}
