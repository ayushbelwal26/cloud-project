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
    <article className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">How CloudWise works</h1>
        <p className="mt-2 max-w-3xl text-[#9aabc0]">
          These are the actual rules and formulas used by the application. All
          prices come from the fictional ABES Cloud rate card, not from a real
          cloud provider.
        </p>
      </header>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">1. IaaS, PaaS and SaaS</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
          <li>
            <strong>IaaS</strong> (Infrastructure as a Service) rents virtual
            machines. The user manages the operating system and above.
          </li>
          <li>
            <strong>PaaS</strong> (Platform as a Service) provides a managed
            application platform. The provider manages the OS and runtime.
          </li>
          <li>
            <strong>SaaS</strong> (Software as a Service) delivers ready-made
            software, usually billed per user.
          </li>
        </ul>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">2. Cloud deployment models</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
          <li>
            <strong>Public Cloud</strong> is owned by a provider and shared by
            many customers.
          </li>
          <li>
            <strong>Private Cloud</strong> is dedicated to one organisation and
            can keep data on campus.
          </li>
          <li>
            <strong>Hybrid Cloud</strong> combines private and public clouds.
          </li>
          <li>
            <strong>Community Cloud</strong> is shared by organisations with
            similar requirements.
          </li>
        </ul>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">3. Recommendation rules</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
          <li>If OS-level control is required, recommend IaaS.</li>
          <li>Otherwise, recommend PaaS for a custom application workload.</li>
          <li>
            SaaS still appears in the cost comparison, but CloudWise does not
            recommend SaaS because the form does not establish a ready-made
            software requirement.
          </li>
          <li>If data must stay on campus, recommend Private Cloud.</li>
          <li>Otherwise, recommend Public Cloud.</li>
          <li>
            Hybrid and Community Cloud are explained as alternatives, but the
            form does not collect enough information to recommend them reliably.
          </li>
        </ul>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">4. Target utilisation formula</h2>
        <p className="mt-3 text-sm leading-6">
          CloudWise keeps spare capacity by targeting{" "}
          {SYSTEM_PARAMS.targetUtilisation * 100}% utilisation. Required
          instances are:
        </p>
        <p className="mt-2 rounded bg-[#172235] px-3 py-2 font-mono text-sm">
          ceil(requests / (instanceCapacity × {SYSTEM_PARAMS.targetUtilisation}))
        </p>
        <p className="mt-3 text-sm leading-6">
          For monthly IaaS costing, CloudWise first selects the smallest VM size
          whose usable capacity can support peak traffic. If even one Large VM
          is not enough, it keeps Large VMs and increases the instance count.
        </p>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">5. Minimum instance rule</h2>
        <p className="mt-3 text-sm leading-6">
          CloudWise never provisions fewer than {SYSTEM_PARAMS.minInstances}{" "}
          instance, even if traffic is zero.
        </p>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">6. One-hour scale-up delay</h2>
        <p className="mt-3 text-sm leading-6">
          The simulator starts with one provisioned instance at Hour 00. At each
          later hour, the instances requested by the previous hour become
          available. Scale-down also follows the previous hour&apos;s
          requirement. If traffic rises faster than capacity, that hour is an
          SLA breach.
        </p>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">7. ABES Cloud fictional rate card</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#2a3a52]">
                <th className="py-2 pr-4">Resource</th>
                <th className="py-2 pr-4">Price</th>
                <th className="py-2">Capacity</th>
              </tr>
            </thead>
            <tbody>
              {IAAS_VM_SIZES.map((size) => (
                <tr key={size.id} className="border-b border-[#2a3a52]">
                  <td className="py-2 pr-4">{size.label}</td>
                  <td className="py-2 pr-4">₹{size.hourlyPrice}/hour</td>
                  <td className="py-2">{size.capacityRps} requests/second</td>
                </tr>
              ))}
              <tr className="border-b border-[#2a3a52]">
                <td className="py-2 pr-4">Reserved IaaS</td>
                <td className="py-2 pr-4">
                  {RATE_CARD.iaas.reservedDiscount * 100}% discount
                </td>
                <td className="py-2">All {SYSTEM_PARAMS.hoursPerMonth} hours billed</td>
              </tr>
              <tr className="border-b border-[#2a3a52]">
                <td className="py-2 pr-4">{RATE_CARD.paas.label}</td>
                <td className="py-2 pr-4">₹{RATE_CARD.paas.hourlyPrice}/hour</td>
                <td className="py-2">{RATE_CARD.paas.capacityRps} requests/second</td>
              </tr>
              <tr className="border-b border-[#2a3a52]">
                <td className="py-2 pr-4">{RATE_CARD.saas.label}</td>
                <td className="py-2 pr-4">
                  ₹{RATE_CARD.saas.pricePerUserPerMonth}/user/month
                </td>
                <td className="py-2">Unlimited</td>
              </tr>
              <tr className="border-b border-[#2a3a52]">
                <td className="py-2 pr-4">On-premise server</td>
                <td className="py-2 pr-4">
                  {formatInr(RATE_CARD.onPremise.serverOneTimeCost)} one-time
                </td>
                <td className="py-2">{RATE_CARD.onPremise.capacityRps} requests/second</td>
              </tr>
              <tr className="border-b border-[#2a3a52]">
                <td className="py-2 pr-4">On-premise power and upkeep</td>
                <td className="py-2 pr-4">
                  {formatInr(RATE_CARD.onPremise.powerAndUpkeepPerMonth)}/month
                </td>
                <td className="py-2">—</td>
              </tr>
              <tr className="border-b border-[#2a3a52]">
                <td className="py-2 pr-4">Storage</td>
                <td className="py-2 pr-4">
                  ₹{RATE_CARD.storage.pricePerGbMonth}/GB-month
                </td>
                <td className="py-2">—</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">Data transfer out</td>
                <td className="py-2 pr-4">
                  ₹{RATE_CARD.dataTransferOut.pricePerGb}/GB
                </td>
                <td className="py-2">—</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-[#9aabc0]">
          Predefined curves: College ERP peak{" "}
          {Math.max(...TRAFFIC_TEMPLATES["college-erp"].traffic)} rps, Food
          Delivery peak {Math.max(...TRAFFIC_TEMPLATES["food-delivery"].traffic)}{" "}
          rps. System parameters are stored in{" "}
          <code>src/config/cloud-config.ts</code>.
        </p>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">8. Monthly cost calculation</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
          <li>
            On-demand IaaS compute = instances × hourly VM price ×{" "}
            {SYSTEM_PARAMS.hoursPerMonth}.
          </li>
          <li>
            Reserved IaaS compute = on-demand IaaS compute ×{" "}
            {1 - RATE_CARD.iaas.reservedDiscount}.
          </li>
          <li>
            PaaS compute = required PaaS instances × ₹
            {RATE_CARD.paas.hourlyPrice} × {SYSTEM_PARAMS.hoursPerMonth}.
          </li>
          <li>
            SaaS = number of users × ₹{RATE_CARD.saas.pricePerUserPerMonth}.
          </li>
          <li>
            On-premise monthly cost = ({RATE_CARD.onPremise.serverOneTimeCost} /{" "}
            {RATE_CARD.onPremise.amortisationMonths}) +{" "}
            {RATE_CARD.onPremise.powerAndUpkeepPerMonth} ={" "}
            {formatInr(monthlyOnPremiseCost())}.
          </li>
          <li>
            Storage cost = storage GB × ₹{RATE_CARD.storage.pricePerGbMonth}.
            Transfer cost = data-out GB × ₹{RATE_CARD.dataTransferOut.pricePerGb}.
          </li>
          <li>
            Cloud options include storage and transfer. SaaS also includes those
            charges so the supplied workload costs stay comparable. On-premise
            storage and transfer are shown as ₹0 because the rate card does not
            list separate on-premise charges.
          </li>
        </ul>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">
          9. Over-provisioning waste and SLA breaches
        </h2>
        <p className="mt-3 text-sm leading-6">
          The simulator uses the IaaS Small VM baseline (100 requests/second, ₹4
          /hour) when IaaS is recommended, and the PaaS instance (150
          requests/second, ₹6/hour) when PaaS is recommended.
        </p>
        <p className="mt-2 rounded bg-[#172235] px-3 py-2 font-mono text-sm">
          waste % = (fixed instance-hours − required instance-hours) / fixed
          instance-hours × 100
        </p>
        <p className="mt-2 rounded bg-[#172235] px-3 py-2 font-mono text-sm">
          money saved = (fixed instance-hours − actual provisioned
          instance-hours) × hourly instance price
        </p>
        <p className="mt-3 text-sm leading-6">
          An hour is an SLA breach when hourly requests are greater than
          provisioned instances × instance capacity ×{" "}
          {SYSTEM_PARAMS.targetUtilisation}. The simulation does not guarantee
          SLA compliance.
        </p>
      </section>

      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5">
        <h2 className="text-xl font-semibold">
          10. Elasticity and measured service
        </h2>
        <p className="mt-3 text-sm leading-6">
          Elasticity means capacity can grow or shrink with demand. In
          CloudWise, required instances change each hour with the traffic curve.
          Measured service means usage is metered and billed. Here, compute is
          billed by instance-hours, storage by GB-month, and transfer by GB out.
        </p>
      </section>
    </article>
  );
}
