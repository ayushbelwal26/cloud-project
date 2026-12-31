import { corsPreflight, withCors } from "@/lib/cors";
import { getScenarioById } from "@/lib/database";
import { handleRouteError, jsonError } from "@/lib/http";
import { isUuid } from "@/lib/validation";

export async function OPTIONS() {
  return corsPreflight();
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  if (!isUuid(id)) {
    return jsonError("The scenario ID is invalid.", 400);
  }

  try {
    const scenario = await getScenarioById(id);
    if (!scenario) {
      return jsonError("No saved scenario was found for this ID.", 404);
    }
    return withCors(Response.json({ scenario }));
  } catch (error) {
    return handleRouteError(error);
  }
}
