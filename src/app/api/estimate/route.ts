import { buildEstimate } from "@/lib/calculations";
import { corsPreflight, withCors } from "@/lib/cors";
import { jsonError } from "@/lib/http";
import { validateWorkloadInput } from "@/lib/validation";

export async function OPTIONS() {
  return corsPreflight();
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Request body must be valid JSON.", 400);
  }

  const validated = validateWorkloadInput(body);
  if (!validated.ok) {
    return jsonError("The workload input is invalid.", 400, validated.issues);
  }

  const estimate = buildEstimate(validated.data);

  return withCors(
    Response.json({
      input: estimate.input,
      recommendedServiceModel: estimate.recommendation.serviceModel,
      recommendedDeploymentModel: estimate.recommendation.deploymentModel,
      recommendationReasons: estimate.recommendation.reasons,
      recommendation: estimate.recommendation,
      costBreakdown: estimate.costs,
      costs: estimate.costs,
      elasticity: estimate.elasticity,
      slaBreachHours: estimate.elasticity.slaBreachHours,
    }),
  );
}
