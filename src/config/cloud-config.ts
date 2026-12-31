/**
 * Central configuration for CloudWise.
 * All fixed system parameters and ABES Cloud fictional rate-card values live here.
 * Do not copy these numbers into other files — import them from this module.
 */

export const SYSTEM_PARAMS = {
  targetUtilisation: 0.7,
  minInstances: 1,
  scaleUpDelayHours: 1,
  billingDays: 30,
  hoursPerMonth: 720,
} as const;

export const TRAFFIC_TEMPLATES = {
  "college-erp": {
    id: "college-erp",
    label: "College ERP",
    traffic: [
      20, 15, 10, 8, 8, 12, 30, 70, 110, 150, 180, 200, 190, 170, 160, 180, 210,
      230, 200, 150, 100, 60, 40, 25,
    ],
  },
  "food-delivery": {
    id: "food-delivery",
    label: "Food Delivery",
    traffic: [
      15, 10, 8, 8, 12, 20, 40, 70, 100, 130, 160, 180, 190, 210, 230, 250, 270,
      260, 230, 180, 120, 70, 40, 25,
    ],
  },
} as const;

export const IAAS_VM_SIZES = [
  {
    id: "small",
    label: "IaaS VM Small",
    hourlyPrice: 4,
    capacityRps: 100,
  },
  {
    id: "medium",
    label: "IaaS VM Medium",
    hourlyPrice: 8,
    capacityRps: 200,
  },
  {
    id: "large",
    label: "IaaS VM Large",
    hourlyPrice: 16,
    capacityRps: 400,
  },
] as const;

export const RATE_CARD = {
  iaas: {
    reservedDiscount: 0.4,
    reservedBillableHours: SYSTEM_PARAMS.hoursPerMonth,
    sizes: IAAS_VM_SIZES,
  },
  paas: {
    label: "PaaS app instance",
    hourlyPrice: 6,
    capacityRps: 150,
  },
  saas: {
    label: "SaaS subscription",
    pricePerUserPerMonth: 150,
  },
  onPremise: {
    serverOneTimeCost: 240000,
    capacityRps: 400,
    powerAndUpkeepPerMonth: 3000,
    amortisationMonths: 36,
  },
  storage: {
    pricePerGbMonth: 2,
  },
  dataTransferOut: {
    pricePerGb: 5,
  },
} as const;

export const ELASTICITY_BASELINE = {
  iaas: {
    label: "IaaS Small VM baseline",
    capacityRps: IAAS_VM_SIZES[0].capacityRps,
    hourlyPrice: IAAS_VM_SIZES[0].hourlyPrice,
  },
  paas: {
    label: "PaaS app instance",
    capacityRps: RATE_CARD.paas.capacityRps,
    hourlyPrice: RATE_CARD.paas.hourlyPrice,
  },
} as const;

export function monthlyOnPremiseCost(): number {
  return (
    RATE_CARD.onPremise.serverOneTimeCost /
      RATE_CARD.onPremise.amortisationMonths +
    RATE_CARD.onPremise.powerAndUpkeepPerMonth
  );
}
