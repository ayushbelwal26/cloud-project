import Link from "next/link";
import { WorkloadAdvisor } from "@/components/WorkloadAdvisor";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="beige-card relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-3 py-1 text-xs font-semibold text-[#7c471a]">
              ABES Cloud Economics · Units 1–3 Advisor
            </span>
            <h1 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[#231f1a] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
              Architect &amp; price your cloud workload before you deploy.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#695e4f]">
              Compare IaaS, PaaS, SaaS, and on-premise deployments against the
              ABES Cloud rate card, simulate 24-hour elastic scaling with
              1-hour scale-up delay, and save shareable scenarios.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 lg:flex-col lg:items-end">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-[#d9ccb6] bg-[#f6f1e7] px-3 py-1.5 text-xs font-medium text-[#352f27]">
                70% target utilisation
              </span>
              <span className="rounded-full border border-[#d9ccb6] bg-[#f6f1e7] px-3 py-1.5 text-xs font-medium text-[#352f27]">
                1h scale-up delay
              </span>
              <span className="rounded-full border border-[#d9ccb6] bg-[#f6f1e7] px-3 py-1.5 text-xs font-medium text-[#352f27]">
                30-day billing cycle
              </span>
            </div>
            <Link
              href="/how-it-works"
              className="text-xs font-semibold text-[#9a5b25] underline-offset-4 hover:underline"
            >
              Inspect decision rules &amp; rate card →
            </Link>
          </div>
        </div>
      </section>

      <WorkloadAdvisor />
    </div>
  );
}
