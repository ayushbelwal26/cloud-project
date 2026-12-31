import {
  IAAS_VM_SIZES,
  RATE_CARD,
  SYSTEM_PARAMS,
  TRAFFIC_TEMPLATES,
  monthlyOnPremiseCost,
} from "@/config/cloud-config";
import { formatInr } from "@/lib/calculations";

export default function HowItWorksPage() {
  return (
    <article className="space-y-6">
      <header className="beige-card rounded-3xl p-6 sm:p-8">
        <span className="inline-flex rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-3 py-1 text-xs font-semibold text-[#7c471a]">
          Decision Rulebook &amp; Rate Card
        </span>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#231f1a]">
          How CloudWise decides
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#695e4f]">
          Every recommendation rule, sizing formula, and price in the
          application is documented here. All pricing comes from the fictional
          ABES Cloud rate card in{" "}
          <code className="rounded bg-[#ede4d3] px-1.5 py-0.5 font-mono text-xs text-[#231f1a]">
            src/config/cloud-config.ts
          </code>
          .
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="beige-card rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#231f1a]">
            1. IaaS, PaaS and SaaS
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-6 text-[#352f27]">
            <li>
              <strong className="text-[#231f1a]">IaaS</strong> (Infrastructure
              as a Service) rents virtual machines. The user manages the
              operating system and above.
            </li>
            <li>
              <strong className="text-[#231f1a]">PaaS</strong> (Platform as a
              Service) provides a managed application platform. The provider
              manages the OS and runtime.
            </li>
            <li>
              <strong className="text-[#231f1a]">SaaS</strong> (Software as a
              Service) delivers ready-made software, billed per user.
            </li>
          </ul>
        </section>

        <section className="beige-card rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#231f1a]">
            2. Cloud deployment models
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-6 text-[#352f27]">
            <li>
              <strong className="text-[#231f1a]">Public Cloud</strong> is owned
              by a provider and shared by many customers.
            </li>
            <li>
              <strong className="text-[#231f1a]">Private Cloud</strong> is
              dedicated to one organisation and can keep data on campus.
            </li>
            <li>
              <strong className="text-[#231f1a]">Hybrid Cloud</strong> combines
              private and public clouds.
            </li>
            <li>
              <strong className="text-[#231f1a]">Community Cloud</strong> is
              shared by organisations with similar requirements.
            </li>
          </ul>
        </section>
      </div>

      <section className="beige-card rounded-2xl p-6">
        <h2 className="font-display text-xl font-semibold text-[#231f1a]">
          3. Recommendation rules
        </h2>
        <ul className="mt-3 grid gap-2.5 text-sm leading-6 text-[#352f27] sm:grid-cols-2">
          <li className="rounded-xl border border-[#e4d8c3] bg-[#f6f1e7] p-3.5">
            If <strong>OS-level control</strong> is required → recommend{" "}
            <strong className="text-[#7c471a]">IaaS</strong>.
          </li>
          <li className="rounded-xl border border-[#e4d8c3] bg-[#f6f1e7] p-3.5">
            Otherwise → recommend{" "}
            <strong className="text-[#245342]">PaaS</strong> for a custom
            application workload.
          </li>
          <li className="rounded-xl border border-[#e4d8c3] bg-[#f6f1e7] p-3.5">
            If <strong>data must stay on campus</strong> → recommend{" "}
            <strong className="text-[#245342]">Private Cloud</strong>.
          </li>
          <li className="rounded-xl border border-[#e4d8c3] bg-[#f6f1e7] p-3.5">
            Otherwise → recommend{" "}
            <strong className="text-[#7c471a]">Public Cloud</strong>.
          </li>
        </ul>
        <p className="mt-3 text-xs text-[#695e4f]">
          SaaS is shown in the monthly cost table for completeness, and Hybrid
          and Community Cloud are explained as alternative deployment options.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="beige-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-[#231f1a]">
            4. Target utilisation ({SYSTEM_PARAMS.targetUtilisation * 100}%)
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#352f27]">
            Required instances at any hour:
          </p>
          <p className="mt-2 rounded-xl border border-[#d9ccb6] bg-[#ede4d3] px-3 py-2 font-mono text-xs text-[#231f1a]">
            ceil(req/s ÷ (capacity × {SYSTEM_PARAMS.targetUtilisation}))
          </p>
          <p className="mt-2 text-xs leading-5 text-[#695e4f]">
            For IaaS monthly sizing, CloudWise chooses the smallest VM whose 70%
            usable capacity fits peak traffic, or scales Large VMs out.
          </p>
        </section>

        <section className="beige-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-[#231f1a]">
            5. Minimum instance rule
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#352f27]">
            CloudWise never provisions fewer than{" "}
            <strong>{SYSTEM_PARAMS.minInstances}</strong> instance at any hour,
            even when traffic drops near zero.
          </p>
        </section>

        <section className="beige-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-[#231f1a]">
            6. One-hour scale-up delay
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#352f27]">
            Hour 00 starts with 1 instance. Each subsequent hour receives the
            previous hour&apos;s required count. Rapid spikes cause{" "}
            <strong className="text-[#a3332d]">SLA breach hours</strong>.
          </p>
        </section>
      </div>

      <section className="beige-card rounded-2xl p-6">
        <h2 className="font-display text-xl font-semibold text-[#231f1a]">
          7. ABES Cloud fictional rate card
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#d9ccb6] bg-[#ede4d3]/80 text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
                <th className="rounded-tl-xl px-4 py-3">Resource</th>
                <th className="px-4 py-3">Price</th>
                <th className="rounded-tr-xl px-4 py-3">Capacity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4d8c3]">
              {IAAS_VM_SIZES.map((size) => (
                <tr key={size.id} className="bg-[#fcf9f2]">
                  <td className="px-4 py-2.5 font-medium text-[#231f1a]">
                    {size.label}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">
                    ₹{size.hourlyPrice}/hour
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">
                    {size.capacityRps} requests/second
                  </td>
                </tr>
              ))}
              <tr className="bg-[#fcf9f2]">
                <td className="px-4 py-2.5 font-medium text-[#231f1a]">
                  Reserved IaaS
                </td>
                <td className="px-4 py-2.5">
                  {RATE_CARD.iaas.reservedDiscount * 100}% discount
                </td>
                <td className="px-4 py-2.5">
                  All {SYSTEM_PARAMS.hoursPerMonth} hours billed
                </td>
              </tr>
              <tr className="bg-[#fcf9f2]">
                <td className="px-4 py-2.5 font-medium text-[#231f1a]">
                  {RATE_CARD.paas.label}
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  ₹{RATE_CARD.paas.hourlyPrice}/hour
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  {RATE_CARD.paas.capacityRps} requests/second
                </td>
              </tr>
              <tr className="bg-[#fcf9f2]">
                <td className="px-4 py-2.5 font-medium text-[#231f1a]">
                  {RATE_CARD.saas.label}
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  ₹{RATE_CARD.saas.pricePerUserPerMonth}/user/month
                </td>
                <td className="px-4 py-2.5">Unlimited</td>
              </tr>
              <tr className="bg-[#fcf9f2]">
                <td className="px-4 py-2.5 font-medium text-[#231f1a]">
                  On-premise server
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  {formatInr(RATE_CARD.onPremise.serverOneTimeCost)} one-time
                  (36 mo)
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  {RATE_CARD.onPremise.capacityRps} requests/second
                </td>
              </tr>
              <tr className="bg-[#fcf9f2]">
                <td className="px-4 py-2.5 font-medium text-[#231f1a]">
                  On-premise power &amp; upkeep
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  {formatInr(RATE_CARD.onPremise.powerAndUpkeepPerMonth)}/month
                </td>
                <td className="px-4 py-2.5">—</td>
              </tr>
              <tr className="bg-[#fcf9f2]">
                <td className="px-4 py-2.5 font-medium text-[#231f1a]">
                  Storage
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  ₹{RATE_CARD.storage.pricePerGbMonth}/GB-month
                </td>
                <td className="px-4 py-2.5">—</td>
              </tr>
              <tr className="bg-[#fcf9f2]">
                <td className="px-4 py-2.5 font-medium text-[#231f1a]">
                  Data transfer out
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  ₹{RATE_CARD.dataTransferOut.pricePerGb}/GB
                </td>
                <td className="px-4 py-2.5">—</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[#695e4f]">
          Predefined curves: College ERP peak{" "}
          {Math.max(...TRAFFIC_TEMPLATES["college-erp"].traffic)} req/s, Food
          Delivery peak{" "}
          {Math.max(...TRAFFIC_TEMPLATES["food-delivery"].traffic)} req/s.
          Monthly on-premise amortised cost ={" "}
          {formatInr(monthlyOnPremiseCost())}.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="beige-card rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#231f1a]">
            8. Over-provisioning waste &amp; SLA breaches
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#352f27]">
            Uses IaaS Small (100 req/s, ₹4/hr) when IaaS is recommended, and
            PaaS (150 req/s, ₹6/hr) when PaaS is recommended.
          </p>
          <p className="mt-3 rounded-xl border border-[#d9ccb6] bg-[#ede4d3] px-3 py-2 font-mono text-xs text-[#231f1a]">
            waste % = (fixed inst-hrs − required inst-hrs) ÷ fixed inst-hrs ×
            100
          </p>
          <p className="mt-2 rounded-xl border border-[#d9ccb6] bg-[#ede4d3] px-3 py-2 font-mono text-xs text-[#231f1a]">
            money saved = (fixed inst-hrs − actual inst-hrs) × hourly price
          </p>
        </section>

        <section className="beige-card rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#231f1a]">
            9. Elasticity &amp; measured service
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#352f27]">
            Elasticity allows capacity to scale with demand across the 24-hour
            traffic curve. Measured service meters compute by instance-hours,
            storage by GB-month, and transfer by GB out—contrasting with fixed
            peak provisioning and upfront on-premise CapEx.
          </p>
        </section>
      </div>
    </article>
  );
}
