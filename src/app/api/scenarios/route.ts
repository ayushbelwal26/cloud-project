import { buildEstimate } from "@/lib/calculations";
import { corsPreflight, withCors } from "@/lib/cors";
import { insertScenario, listScenarios } from "@/lib/database";
import { handleRouteError, jsonError } from "@/lib/http";
import { validateScenarioName, validateWorkloadInput } from "@/lib/validation";

export async function OPTIONS() {
  return corsPreflight();
}

export async function GET() {
  try {
    const scenarios = await listScenarios();
    return withCors(Response.json({ scenarios }));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Request body must be valid JSON.", 400);
  }

  if (!body || typeof body !== "object") {
    return jsonError("Request body must be a JSON object.", 400);
  }

  const payload = body as Record<string, unknown>;
  const nameIssue = validateScenarioName(payload.name);
  if (nameIssue) {
    return jsonError(nameIssue.message, 400, [nameIssue]);
  }

  const validated = validateWorkloadInput(payload);
  if (!validated.ok) {
    return jsonError("The scenario input is invalid.", 400, validated.issues);
  }

  try {
    const estimate = buildEstimate(validated.data);
    const saved = await insertScenario({
      id: crypto.randomUUID(),
      name: String(payload.name).trim(),
      input: validated.data,
      recommendedServiceModel: estimate.recommendation.serviceModel,
      recommendedDeploymentModel: estimate.recommendation.deploymentModel,
      costBreakdown: estimate.costs,
    });

    return withCors(
      Response.json(
        {
          scenario: saved,
          url: `/scenario/${saved.id}`,
        },
        { status: 201 },
      ),
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
