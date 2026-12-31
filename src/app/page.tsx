import { WorkloadAdvisor } from "@/components/WorkloadAdvisor";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-semibold tracking-tight">
          Cloud workload advisor
        </h1>
        <p className="mt-2 max-w-3xl text-[#9aabc0]">
          CloudWise recommends a service model and deployment model, compares
          monthly ABES Cloud costs, and simulates 24-hour elasticity for a
          college workload.
        </p>
      </section>
      <WorkloadAdvisor />
    </div>
  );
}
