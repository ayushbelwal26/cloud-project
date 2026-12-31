import {
  ELASTICITY_BASELINE,
  IAAS_VM_SIZES,
  RATE_CARD,
  SYSTEM_PARAMS,
  monthlyOnPremiseCost,
} from "@/config/cloud-config";
import { recommendModels } from "@/lib/recommendations";
import type {
  CostBreakdown,
  CostLine,
  ElasticityResult,
  EstimateResult,
  HourlyElasticity,
  IaasSizing,
  ServiceModel,
  WorkloadInput,
} from "@/types";

export function peakRequests(traffic: number[]): number {
  return Math.max(...traffic);
}

export function requiredInstances(
  requests: number,
  capacityRps: number,
): number {
  const usableCapacity = capacityRps * SYSTEM_PARAMS.targetUtilisation;
  const raw = Math.ceil(requests / usableCapacity);
  return Math.max(SYSTEM_PARAMS.minInstances, raw);
}

/**
 * Choose the smallest VM size whose 70% usable capacity can support peak traffic.
 * If even one Large VM is not enough, keep Large and scale out with more instances.
 */
export function sizeIaas(peak: number): IaasSizing {
  for (const size of IAAS_VM_SIZES) {
    if (peak <= size.capacityRps * SYSTEM_PARAMS.targetUtilisation) {
      return {
        vmSizeId: size.id,
        vmLabel: size.label,
        capacityRps: size.capacityRps,
        hourlyPrice: size.hourlyPrice,
        instances: SYSTEM_PARAMS.minInstances,
      };
    }
  }

  const large = IAAS_VM_SIZES[IAAS_VM_SIZES.length - 1];
  return {
    vmSizeId: large.id,
    vmLabel: large.label,
    capacityRps: large.capacityRps,
    hourlyPrice: large.hourlyPrice,
    instances: requiredInstances(peak, large.capacityRps),
  };
}

function cloudStorageCost(storageGB: number): number {
  return storageGB * RATE_CARD.storage.pricePerGbMonth;
}

function cloudTransferCost(dataOutGB: number): number {
  return dataOutGB * RATE_CARD.dataTransferOut.pricePerGb;
}

function makeCostLine(
  id: CostLine["id"],
  label: string,
  computeCost: number,
  storageCost: number,
  transferCost: number,
  notes: string,
): CostLine {
  return {
    id,
    label,
    computeCost,
    storageCost,
    transferCost,
    totalCost: computeCost + storageCost + transferCost,
    notes,
  };
}

export function calculateCosts(input: WorkloadInput): CostBreakdown {
  const peak = peakRequests(input.traffic);
  const iaasSizing = sizeIaas(peak);
  const hours = SYSTEM_PARAMS.hoursPerMonth;

  const onDemandCompute =
    iaasSizing.instances * iaasSizing.hourlyPrice * hours;
  const reservedCompute =
    onDemandCompute * (1 - RATE_CARD.iaas.reservedDiscount);

  const paasInstances = requiredInstances(peak, RATE_CARD.paas.capacityRps);
  const paasCompute = paasInstances * RATE_CARD.paas.hourlyPrice * hours;

  const saasCompute = input.users * RATE_CARD.saas.pricePerUserPerMonth;
  const onPremiseCompute = monthlyOnPremiseCost();

  const storageCost = cloudStorageCost(input.storageGB);
  const transferCost = cloudTransferCost(input.dataOutGB);

  const options: CostLine[] = [
    makeCostLine(
      "onDemandIaas",
      "On-demand IaaS",
      onDemandCompute,
      storageCost,
      transferCost,
      `${iaasSizing.instances} × ${iaasSizing.vmLabel} billed for ${hours} hours.`,
    ),
    makeCostLine(
      "reservedIaas",
      "Reserved IaaS",
      reservedCompute,
      storageCost,
      transferCost,
      `On-demand IaaS compute with a ${RATE_CARD.iaas.reservedDiscount * 100}% discount. Reserved instances are billed for all ${hours} hours.`,
    ),
    makeCostLine(
      "paas",
      "PaaS",
      paasCompute,
      storageCost,
      transferCost,
      `${paasInstances} PaaS instance(s) at ₹${RATE_CARD.paas.hourlyPrice}/hour for ${hours} hours.`,
    ),
    makeCostLine(
      "saas",
      "SaaS",
      saasCompute,
      storageCost,
      transferCost,
      `₹${RATE_CARD.saas.pricePerUserPerMonth} per user per month. Storage and transfer are included so the supplied workload costs stay comparable.`,
    ),
    makeCostLine(
      "onPremise",
      "On-premise",
      onPremiseCompute,
      0,
      0,
      `Server cost amortised over ${RATE_CARD.onPremise.amortisationMonths} months plus monthly power and upkeep. Storage and transfer are shown as ₹0 because the rate card does not list separate on-premise charges.`,
    ),
  ];

  return {
    peakRequests: peak,
    iaasSizing,
    storageCost,
    transferCost,
    onPremiseStorageNote:
      "On-premise storage and data-transfer charges are shown as ₹0 because the ABES Cloud rate card does not specify separate on-premise storage or transfer prices.",
    options,
  };
}

function hourLabel(hour: number): string {
  return `Hour ${String(hour).padStart(2, "0")}`;
}

export function simulateElasticity(
  traffic: number[],
  serviceModel: ServiceModel,
): ElasticityResult {
  const baseline =
    serviceModel === "IaaS"
      ? ELASTICITY_BASELINE.iaas
      : ELASTICITY_BASELINE.paas;

  const required = traffic.map((requests) =>
    requiredInstances(requests, baseline.capacityRps),
  );
  const fixedInstances = Math.max(...required);

  const hours: HourlyElasticity[] = traffic.map((requests, hour) => {
    // Hour 0 starts with one instance. Later hours receive the previous hour's required count.
    const provisionedInstances =
      hour === 0 ? SYSTEM_PARAMS.minInstances : required[hour - 1];
    const usableCapacity =
      provisionedInstances *
      baseline.capacityRps *
      SYSTEM_PARAMS.targetUtilisation;
    const slaBreach = requests > usableCapacity;

    return {
      hour,
      label: hourLabel(hour),
      requests,
      requiredInstances: required[hour],
      fixedInstances,
      provisionedInstances,
      slaBreach,
    };
  });

  const requiredInstanceHours = required.reduce((sum, value) => sum + value, 0);
  const actualInstanceHours = hours.reduce(
    (sum, row) => sum + row.provisionedInstances,
    0,
  );
  const fixedInstanceHours = fixedInstances * traffic.length;

  const overProvisioningWastePercent =
    fixedInstanceHours === 0
      ? 0
      : ((fixedInstanceHours - requiredInstanceHours) / fixedInstanceHours) *
        100;

  const moneySaved =
    (fixedInstanceHours - actualInstanceHours) * baseline.hourlyPrice;

  return {
    serviceModel,
    capacityLabel: baseline.label,
    instanceCapacityRps: baseline.capacityRps,
    hourlyPrice: baseline.hourlyPrice,
    hours,
    slaBreachHours: hours.filter((row) => row.slaBreach).map((row) => row.hour),
    overProvisioningWastePercent,
    moneySaved,
    fixedInstanceHours,
    requiredInstanceHours,
    actualInstanceHours,
  };
}

export function buildEstimate(input: WorkloadInput): EstimateResult {
  const recommendation = recommendModels(input);
  return {
    input,
    recommendation,
    costs: calculateCosts(input),
    elasticity: simulateElasticity(input.traffic, recommendation.serviceModel),
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}
