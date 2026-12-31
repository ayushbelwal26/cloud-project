export type TrafficTemplateId = "college-erp" | "food-delivery" | "custom";

export type ServiceModel = "IaaS" | "PaaS";

export type DeploymentModel = "Public Cloud" | "Private Cloud";

export type CostOptionId =
  | "onDemandIaas"
  | "reservedIaas"
  | "paas"
  | "saas"
  | "onPremise";

export interface WorkloadInput {
  users: number;
  trafficTemplate: TrafficTemplateId;
  traffic: number[];
  storageGB: number;
  dataOutGB: number;
  osControl: boolean;
  campusData: boolean;
}

export interface RecommendationResult {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  reasons: string[];
}

export interface IaasSizing {
  vmSizeId: "small" | "medium" | "large";
  vmLabel: string;
  capacityRps: number;
  hourlyPrice: number;
  instances: number;
}

export interface CostLine {
  id: CostOptionId;
  label: string;
  computeCost: number;
  storageCost: number;
  transferCost: number;
  totalCost: number;
  notes: string;
}

export interface CostBreakdown {
  peakRequests: number;
  iaasSizing: IaasSizing;
  storageCost: number;
  transferCost: number;
  onPremiseStorageNote: string;
  options: CostLine[];
}

export interface HourlyElasticity {
  hour: number;
  label: string;
  requests: number;
  requiredInstances: number;
  fixedInstances: number;
  provisionedInstances: number;
  slaBreach: boolean;
}

export interface ElasticityResult {
  serviceModel: ServiceModel;
  capacityLabel: string;
  instanceCapacityRps: number;
  hourlyPrice: number;
  hours: HourlyElasticity[];
  slaBreachHours: number[];
  overProvisioningWastePercent: number;
  moneySaved: number;
  fixedInstanceHours: number;
  requiredInstanceHours: number;
  actualInstanceHours: number;
}

export interface EstimateResult {
  input: WorkloadInput;
  recommendation: RecommendationResult;
  costs: CostBreakdown;
  elasticity: ElasticityResult;
}

export interface SavedScenario {
  id: string;
  name: string;
  users: number;
  trafficTemplate: TrafficTemplateId;
  traffic: number[];
  storageGB: number;
  dataOutGB: number;
  osControl: boolean;
  campusData: boolean;
  recommendedServiceModel: ServiceModel;
  recommendedDeploymentModel: DeploymentModel;
  costBreakdown: CostBreakdown;
  createdAt: string;
}

export interface ValidationIssue {
  field: string;
  message: string;
}
