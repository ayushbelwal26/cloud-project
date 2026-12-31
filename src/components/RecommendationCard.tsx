import type { RecommendationResult } from "@/types";

export function RecommendationCard({
  recommendation,
}: {
  recommendation: RecommendationResult;
}) {
  return (
    <section className="beige-card rounded-2xl p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#7c471a]">
            Architecture Decision
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold text-[#231f1a]">
            Recommended cloud models
          </h2>
        </div>
        <span className="rounded-full border border-[#d9ccb6] bg-[#f6f1e7] px-3 py-1 text-xs font-medium text-[#695e4f]">
          Rules documented on How It Works
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
              Service model
            </p>
            <span className="rounded-full bg-[#f3e4d2] px-2.5 py-0.5 text-[11px] font-semibold text-[#7c471a]">
              Compute tier
            </span>
          </div>
          <p className="font-display mt-2 text-3xl font-semibold text-[#231f1a]">
            {recommendation.serviceModel}
          </p>
          <p className="mt-1 text-xs text-[#695e4f]">
            {recommendation.serviceModel === "IaaS"
              ? "Virtual machines with full OS-level control."
              : "Managed application runtime without OS administration."}
          </p>
        </div>

        <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
              Deployment model
            </p>
            <span className="rounded-full bg-[#e3efe9] px-2.5 py-0.5 text-[11px] font-semibold text-[#245342]">
              Data residency
            </span>
          </div>
          <p className="font-display mt-2 text-3xl font-semibold text-[#231f1a]">
            {recommendation.deploymentModel}
          </p>
          <p className="mt-1 text-xs text-[#695e4f]">
            {recommendation.deploymentModel === "Private Cloud"
              ? "Dedicated on-campus infrastructure for sensitive workloads."
              : "Multi-tenant provider infrastructure for elastic scale."}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-[#e4d8c3] bg-[#fffdf9] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
          Decision rationale
        </p>
        <ul className="mt-2.5 space-y-2 text-sm leading-6 text-[#352f27]">
          {recommendation.reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2.5">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9a5b25]"
                aria-hidden="true"
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
