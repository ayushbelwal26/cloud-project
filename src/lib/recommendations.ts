import type { RecommendationResult, WorkloadInput } from "@/types";

export function recommendModels(input: WorkloadInput): RecommendationResult {
  const reasons: string[] = [];

  const serviceModel = input.osControl ? "IaaS" : "PaaS";
  if (input.osControl) {
    reasons.push(
      "OS-level control is required, so CloudWise recommends IaaS. IaaS gives access to the virtual machine operating system.",
    );
  } else {
    reasons.push(
      "OS-level control is not required, so CloudWise recommends PaaS for this custom application workload. The provider manages the operating system and runtime.",
    );
  }

  reasons.push(
    "SaaS is included in the monthly cost comparison, but it is not recommended because the form does not establish that the workload is an existing ready-made software requirement.",
  );

  const deploymentModel = input.campusData ? "Private Cloud" : "Public Cloud";
  if (input.campusData) {
    reasons.push(
      "Data must stay on campus, so CloudWise recommends Private Cloud.",
    );
  } else {
    reasons.push(
      "Data does not need to stay on campus, so CloudWise recommends Public Cloud.",
    );
  }

  reasons.push(
    "Hybrid Cloud and Community Cloud are alternative deployment models. The current form does not collect enough information to recommend them reliably.",
  );

  return {
    serviceModel,
    deploymentModel,
    reasons,
  };
}
