import { CostComparison } from "@/components/CostComparison";
import { ElasticityChart } from "@/components/ElasticityChart";
import { RecommendationCard } from "@/components/RecommendationCard";
import { formatInr, formatPercent } from "@/lib/calculations";
import type { EstimateResult } from "@/types";

export function EstimateResults({ result }: { result: EstimateResult }) {
  const lowestCostOption = result.costs.options.reduce((min, opt) =>
    opt.totalCost < min.totalCost ? opt : min,
  );

  return (
    <div className="space-y-8">
      {/* Executive KPI Summary Strip */}
      <section
        aria-label="Executive estimate summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="beige-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
            Recommended stack
          </p>
          <p className="font-display mt-2 text-xl font-semibold text-[#231f1a]">
            {result.recommendation.serviceModel} ·{" "}
            {result.recommendation.deploymentModel}
          </p>
          <p className="mt-1 text-xs text-[#695e4f]">
            Tailored from OS &amp; campus rules
          </p>
        </div>

        <div className="beige-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
            Lowest monthly option
          </p>
          <p className="font-display mt-2 text-xl font-semibold tabular-nums text-[#2f6b56]">
            {formatInr(lowestCostOption.totalCost)}
          </p>
          <p className="mt-1 text-xs text-[#695e4f]">{lowestCostOption.label}</p>
        </div>

        <div className="beige-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
            Peak demand &amp; VM fit
          </p>
          <p className="font-display mt-2 text-xl font-semibold tabular-nums text-[#231f1a]">
            {result.costs.peakRequests} req/s
          </p>
          <p className="mt-1 text-xs text-[#695e4f]">
            {result.costs.iaasSizing.instances} × {result.costs.iaasSizing.vmLabel}
          </p>
        </div>

        <div className="beige-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
            Elasticity impact
          </p>
          <p className="font-display mt-2 text-xl font-semibold tabular-nums text-[#9a5b25]">
            {formatPercent(result.elasticity.overProvisioningWastePercent)} waste
          </p>
          <p className="mt-1 text-xs text-[#695e4f]">
            Saves {formatInr(result.elasticity.moneySaved)}/day ·{" "}
            {result.elasticity.slaBreachHours.length} SLA breach(es)
          </p>
        </div>
      </section>

      <RecommendationCard recommendation={result.recommendation} />
      <CostComparison
        costs={result.costs}
        serviceModel={result.recommendation.serviceModel}
      />
      <ElasticityChart result={result.elasticity} />
    </div>
  );
}
