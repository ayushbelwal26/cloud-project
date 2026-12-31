"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { RATE_CARD, SYSTEM_PARAMS } from "@/config/cloud-config";
import { formatInr } from "@/lib/calculations";
import type { CostBreakdown, ServiceModel } from "@/types";

function isRecommendedRow(serviceModel: ServiceModel, optionId: string): boolean {
  if (serviceModel === "IaaS") {
    return optionId === "onDemandIaas" || optionId === "reservedIaas";
  }
  return optionId === "paas";
}

function breakEvenMonth(
  cloudMonthlyCost: number,
  serverOneTime: number,
  monthlyUpkeep: number,
): number | null {
  const monthlyDiff = cloudMonthlyCost - monthlyUpkeep;
  if (monthlyDiff <= 0) {
    return null;
  }
  return Math.ceil(serverOneTime / monthlyDiff);
}

export function CostComparison({
  costs,
  serviceModel,
}: {
  costs: CostBreakdown;
  serviceModel: ServiceModel;
}) {
  const [activeTab, setActiveTab] = useState<"table" | "chart" | "breakeven">(
    "table",
  );

  const cheapestOption = costs.options.reduce((min, opt) =>
    opt.totalCost < min.totalCost ? opt : min,
  );
  const maxCost = Math.max(...costs.options.map((opt) => opt.totalCost), 1);

  const stackedChartData = costs.options.map((opt) => ({
    name: opt.label,
    compute: Math.round(opt.computeCost),
    storage: Math.round(opt.storageCost),
    transfer: Math.round(opt.transferCost),
  }));

  const onDemandMonthly =
    costs.options.find((o) => o.id === "onDemandIaas")?.totalCost ?? 0;
  const reservedMonthly =
    costs.options.find((o) => o.id === "reservedIaas")?.totalCost ?? 0;
  const paasMonthly =
    costs.options.find((o) => o.id === "paas")?.totalCost ?? 0;

  const horizonMonths = RATE_CARD.onPremise.amortisationMonths;
  const breakEvenData = Array.from({ length: horizonMonths }, (_, idx) => {
    const month = idx + 1;
    return {
      month: `M${month}`,
      monthNum: month,
      onPremise: Math.round(
        RATE_CARD.onPremise.serverOneTimeCost +
          RATE_CARD.onPremise.powerAndUpkeepPerMonth * month,
      ),
      onDemandIaas: Math.round(onDemandMonthly * month),
      reservedIaas: Math.round(reservedMonthly * month),
      paas: Math.round(paasMonthly * month),
    };
  });

  const beOnDemand = breakEvenMonth(
    onDemandMonthly,
    RATE_CARD.onPremise.serverOneTimeCost,
    RATE_CARD.onPremise.powerAndUpkeepPerMonth,
  );
  const bePaas = breakEvenMonth(
    paasMonthly,
    RATE_CARD.onPremise.serverOneTimeCost,
    RATE_CARD.onPremise.powerAndUpkeepPerMonth,
  );

  return (
    <section className="beige-card rounded-2xl p-6 sm:p-7">
      <div className="flex flex-col gap-4 border-b border-[#e4d8c3] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#7c471a]">
            Monthly Economics · {SYSTEM_PARAMS.billingDays} Days ({SYSTEM_PARAMS.hoursPerMonth} hrs)
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold text-[#231f1a]">
            Cost comparison &amp; break-even
          </h2>
          <p className="mt-1 text-sm text-[#695e4f]">
            Peak traffic:{" "}
            <strong className="text-[#231f1a] tabular-nums">
              {costs.peakRequests} req/s
            </strong>{" "}
            · IaaS sizing:{" "}
            <strong className="text-[#231f1a]">
              {costs.iaasSizing.instances} × {costs.iaasSizing.vmLabel}
            </strong>
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#d9ccb6] bg-[#ede4d3] p-1 text-xs font-semibold">
          {(
            [
              { id: "table", label: "Cost Table" },
              { id: "chart", label: "Stacked Breakdown" },
              { id: "breakeven", label: "36-Mo Break-Even" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 transition ${
                activeTab === tab.id
                  ? "bg-[#231f1a] text-[#fcf9f2] shadow-xs"
                  : "text-[#574d40] hover:text-[#231f1a]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "table" ? (
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d9ccb6] bg-[#ede4d3]/70 text-xs font-semibold uppercase tracking-wider text-[#695e4f]">
                <th className="rounded-tl-xl px-4 py-3">Deployment Option</th>
                <th className="px-4 py-3">Compute</th>
                <th className="px-4 py-3">Storage</th>
                <th className="px-4 py-3">Transfer</th>
                <th className="rounded-tr-xl px-4 py-3 text-right">
                  Monthly Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4d8c3]">
              {costs.options.map((option) => {
                const highlighted = isRecommendedRow(serviceModel, option.id);
                const isLowest = option.id === cheapestOption.id;
                const widthPct = Math.max(
                  4,
                  Math.round((option.totalCost / maxCost) * 100),
                );
                return (
                  <tr
                    key={option.id}
                    className={`transition ${
                      highlighted
                        ? "bg-[#f3e4d2]/55"
                        : "bg-[#fcf9f2] hover:bg-[#f6f1e7]"
                    }`}
                  >
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#231f1a]">
                          {option.label}
                        </span>
                        {highlighted ? (
                          <span className="rounded-full bg-[#9a5b25] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#fcf9f2]">
                            Recommended fit
                          </span>
                        ) : null}
                        {isLowest ? (
                          <span className="rounded-full bg-[#2f6b56] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#fcf9f2]">
                            Lowest cost
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[#695e4f]">
                        {option.notes}
                      </p>
                      <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#e4d8c3]">
                        <div
                          className={`h-full rounded-full ${
                            highlighted ? "bg-[#9a5b25]" : "bg-[#b09d82]"
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top tabular-nums text-[#352f27]">
                      {formatInr(option.computeCost)}
                    </td>
                    <td className="px-4 py-3.5 align-top tabular-nums text-[#352f27]">
                      {formatInr(option.storageCost)}
                    </td>
                    <td className="px-4 py-3.5 align-top tabular-nums text-[#352f27]">
                      {formatInr(option.transferCost)}
                    </td>
                    <td className="px-4 py-3.5 text-right align-top font-semibold tabular-nums text-[#231f1a]">
                      {formatInr(option.totalCost)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {activeTab === "chart" ? (
        <div className="mt-5 rounded-xl border border-[#d9ccb6] bg-[#fffdf9] p-4">
          <p className="mb-3 text-xs font-medium text-[#695e4f]">
            Stacked monthly cost components (INR) across compute, storage, and
            data transfer
          </p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stackedChartData}>
                <CartesianGrid stroke="#e4d8c3" strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#695e4f" }}
                />
                <YAxis tick={{ fontSize: 12, fill: "#695e4f" }} />
                <Tooltip
                  formatter={(value) => formatInr(Number(value))}
                  contentStyle={{
                    backgroundColor: "#fcf9f2",
                    border: "1px solid #d9ccb6",
                    borderRadius: "10px",
                    color: "#231f1a",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="compute"
                  name="Compute (₹)"
                  stackId="cost"
                  fill="#9a5b25"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="storage"
                  name="Storage (₹)"
                  stackId="cost"
                  fill="#2f6b56"
                />
                <Bar
                  dataKey="transfer"
                  name="Transfer (₹)"
                  stackId="cost"
                  fill="#c89f72"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}

      {activeTab === "breakeven" ? (
        <div className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3.5">
              <p className="text-xs font-medium text-[#695e4f]">
                On-premise upfront CapEx
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#231f1a]">
                {formatInr(RATE_CARD.onPremise.serverOneTimeCost)} +{" "}
                {formatInr(RATE_CARD.onPremise.powerAndUpkeepPerMonth)}/mo
              </p>
            </div>
            <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3.5">
              <p className="text-xs font-medium text-[#695e4f]">
                Break-even vs On-demand IaaS
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#9a5b25]">
                {beOnDemand === null
                  ? "Never (Cloud is cheaper)"
                  : beOnDemand <= horizonMonths
                    ? `Month ${beOnDemand}`
                    : `Month ${beOnDemand} (>36 mo)`}
              </p>
            </div>
            <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3.5">
              <p className="text-xs font-medium text-[#695e4f]">
                Break-even vs PaaS
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#2f6b56]">
                {bePaas === null
                  ? "Never (Cloud is cheaper)"
                  : bePaas <= horizonMonths
                    ? `Month ${bePaas}`
                    : `Month ${bePaas} (>36 mo)`}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#d9ccb6] bg-[#fffdf9] p-4">
            <p className="mb-3 text-xs font-medium text-[#695e4f]">
              Cumulative 36-month cash outlay: On-premise (₹2,40,000 upfront +
              ₹3,000/mo) vs Cloud monthly spend
            </p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={breakEvenData}>
                  <CartesianGrid stroke="#e4d8c3" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    interval={2}
                    tick={{ fontSize: 11, fill: "#695e4f" }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "#695e4f" }} />
                  <Tooltip
                    formatter={(value) => formatInr(Number(value))}
                    contentStyle={{
                      backgroundColor: "#fcf9f2",
                      border: "1px solid #d9ccb6",
                      borderRadius: "10px",
                      color: "#231f1a",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="onPremise"
                    name="On-premise cumulative"
                    stroke="#231f1a"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="onDemandIaas"
                    name="On-demand IaaS"
                    stroke="#9a5b25"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="reservedIaas"
                    name="Reserved IaaS"
                    stroke="#c89f72"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="paas"
                    name="PaaS"
                    stroke="#2f6b56"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : null}

      <p className="mt-4 rounded-xl border border-[#e4d8c3] bg-[#f6f1e7]/80 px-4 py-2.5 text-xs text-[#695e4f]">
        {costs.onPremiseStorageNote}
      </p>
    </section>
  );
}
