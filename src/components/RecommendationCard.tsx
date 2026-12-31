import type { RecommendationResult } from "@/types";

export function RecommendationCard({
  recommendation,
}: {
  recommendation: RecommendationResult;
}) {
  return (
    <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Recommendation</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded border border-[#2a3a52] bg-[#172235] p-4">
          <p className="text-sm text-[#9aabc0]">Service model</p>
          <p className="mt-1 text-xl font-semibold">{recommendation.serviceModel}</p>
        </div>
        <div className="rounded border border-[#2a3a52] bg-[#172235] p-4">
          <p className="text-sm text-[#9aabc0]">Deployment model</p>
          <p className="mt-1 text-xl font-semibold">
            {recommendation.deploymentModel}
          </p>
        </div>
      </div>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6">
        {recommendation.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </section>
  );
}
