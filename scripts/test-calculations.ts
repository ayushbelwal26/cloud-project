import { TRAFFIC_TEMPLATES } from "../src/config/cloud-config";
import {
  buildEstimate,
  calculateCosts,
  requiredInstances,
  simulateElasticity,
  sizeIaas,
} from "../src/lib/calculations";
import { recommendModels } from "../src/lib/recommendations";
import { validateWorkloadInput } from "../src/lib/validation";
import type { WorkloadInput } from "../src/types";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

function almostEqual(actual: number, expected: number, message: string) {
  if (Math.abs(actual - expected) > 0.001) {
    throw new Error(`${message}: expected ${expected}, got ${actual}`);
  }
}

const collegeTraffic = [...TRAFFIC_TEMPLATES["college-erp"].traffic];

const baseInput: WorkloadInput = {
  users: 800,
  trafficTemplate: "college-erp",
  traffic: collegeTraffic,
  storageGB: 100,
  dataOutGB: 200,
  osControl: false,
  campusData: false,
};

assert(requiredInstances(0, 100) === 1, "Minimum instances should be 1");
assert(requiredInstances(70, 100) === 1, "70 rps on Small VM at 70% should need 1");
assert(requiredInstances(71, 100) === 2, "71 rps on Small VM should need 2");

const smallFit = sizeIaas(70);
assert(smallFit.vmSizeId === "small" && smallFit.instances === 1, "Peak 70 should use Small");

const mediumFit = sizeIaas(140);
assert(mediumFit.vmSizeId === "medium" && mediumFit.instances === 1, "Peak 140 should use Medium");

const largeFit = sizeIaas(230);
assert(largeFit.vmSizeId === "large" && largeFit.instances === 1, "Peak 230 should use Large");

const scaledLarge = sizeIaas(281);
assert(scaledLarge.vmSizeId === "large" && scaledLarge.instances === 2, "Peak 281 should use 2 Large");

const paasRecommendation = recommendModels(baseInput);
assert(paasRecommendation.serviceModel === "PaaS", "No OS control should recommend PaaS");
assert(paasRecommendation.deploymentModel === "Public Cloud", "No campus rule should recommend Public Cloud");

const iaasRecommendation = recommendModels({
  ...baseInput,
  osControl: true,
  campusData: true,
});
assert(iaasRecommendation.serviceModel === "IaaS", "OS control should recommend IaaS");
assert(iaasRecommendation.deploymentModel === "Private Cloud", "Campus data should recommend Private Cloud");

const costs = calculateCosts(baseInput);
const storage = 100 * 2;
const transfer = 200 * 5;
almostEqual(costs.storageCost, storage, "Storage cost");
almostEqual(costs.transferCost, transfer, "Transfer cost");

const onDemand = costs.options.find((option) => option.id === "onDemandIaas");
const reserved = costs.options.find((option) => option.id === "reservedIaas");
const paas = costs.options.find((option) => option.id === "paas");
const saas = costs.options.find((option) => option.id === "saas");
const onPrem = costs.options.find((option) => option.id === "onPremise");

assert(Boolean(onDemand && reserved && paas && saas && onPrem), "All cost options should exist");
almostEqual(onDemand!.computeCost, 1 * 16 * 720, "On-demand IaaS compute");
almostEqual(reserved!.computeCost, 1 * 16 * 720 * 0.6, "Reserved IaaS compute");
almostEqual(paas!.computeCost, Math.ceil(230 / (150 * 0.7)) * 6 * 720, "PaaS compute");
almostEqual(saas!.computeCost, 800 * 150, "SaaS compute");
almostEqual(onPrem!.computeCost, 240000 / 36 + 3000, "On-premise compute");
almostEqual(onPrem!.storageCost, 0, "On-premise storage");
almostEqual(onPrem!.transferCost, 0, "On-premise transfer");
almostEqual(saas!.storageCost, storage, "SaaS storage");
almostEqual(onDemand!.totalCost, onDemand!.computeCost + storage + transfer, "On-demand total");

const elasticity = simulateElasticity(collegeTraffic, "IaaS");
assert(elasticity.hours.length === 24, "Elasticity should cover 24 hours");
assert(elasticity.hours[0].provisionedInstances === 1, "Hour 0 starts with 1 instance");
assert(
  elasticity.hours[8].provisionedInstances === elasticity.hours[7].requiredInstances,
  "Hour 8 provisioned count should equal hour 7 required count",
);
assert(elasticity.capacityLabel.includes("Small"), "IaaS simulation should use Small baseline");
assert(elasticity.slaBreachHours.includes(8), "College ERP hour 8 should breach on IaaS Small baseline");

const estimate = buildEstimate(baseInput);
assert(estimate.recommendation.serviceModel === "PaaS", "Estimate should recommend PaaS");
assert(estimate.elasticity.instanceCapacityRps === 150, "PaaS estimate should simulate PaaS capacity");

const invalidUsers = validateWorkloadInput({ ...baseInput, users: 0 });
assert(!invalidUsers.ok, "Zero users should fail validation");

const invalidTraffic = validateWorkloadInput({
  ...baseInput,
  trafficTemplate: "custom",
  traffic: [1, 2, 3],
});
assert(!invalidTraffic.ok, "Short custom traffic should fail validation");

console.log("All calculation tests passed.");
