import { CostComparison } from "@/components/CostComparison";
import { ElasticityChart } from "@/components/ElasticityChart";
import { RecommendationCard } from "@/components/RecommendationCard";
import type { EstimateResult } from "@/types";

export function EstimateResults({ result }: { result: EstimateResult }) {
  return (
    <div className="space-y-6">
      <RecommendationCard recommendation={result.recommendation} />
      <CostComparison
        costs={result.costs}
        serviceModel={result.recommendation.serviceModel}
      />
      <ElasticityChart result={result.elasticity} />
    </div>
  );
}
