import { EstimateResults } from "@/components/EstimateResults";
import { serverApiUrl } from "@/lib/api";
import { buildEstimate } from "@/lib/calculations";
import { DatabaseError, getScenarioById, scenarioToWorkload } from "@/lib/database";
import { isUuid } from "@/lib/validation";
import type { EstimateResult, SavedScenario } from "@/types";
import Link from "next/link";
import { Suspense } from "react";

async function loadScenario(id: string): Promise<
  | { status: "invalid" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ok"; scenario: SavedScenario; result: EstimateResult }
> {
  if (!isUuid(id)) {
    return { status: "invalid" };
  }

  try {
    const remoteUrl = serverApiUrl(`/api/scenarios/${id}`);
    let scenario: SavedScenario | null = null;

    if (remoteUrl) {
      const response = await fetch(remoteUrl, { cache: "no-store" });
      if (response.status === 404) {
        return { status: "missing" };
      }
      const data = await response.json();
      if (!response.ok) {
        return {
          status: "error",
          message: data.error || "The saved scenario could not be loaded.",
        };
      }
      scenario = data.scenario as SavedScenario;
    } else {
      scenario = await getScenarioById(id);
    }

    if (!scenario) {
      return { status: "missing" };
    }
    return {
      status: "ok",
      scenario,
      result: buildEstimate(scenarioToWorkload(scenario)),
    };
  } catch (error) {
    const message =
      error instanceof DatabaseError
        ? error.message
        : "The saved scenario could not be loaded from the database.";
    return { status: "error", message };
  }
}

async function ScenarioContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const loaded = await loadScenario(id);

  if (loaded.status === "invalid") {
    return (
      <p className="rounded border border-[#7f1d1d] bg-[#3a1d1d] px-4 py-3 text-sm text-[#fecaca]">
        This scenario ID is invalid.
      </p>
    );
  }

  if (loaded.status === "missing") {
    return (
      <p className="rounded border border-[#7f1d1d] bg-[#3a1d1d] px-4 py-3 text-sm text-[#fecaca]">
        No saved scenario was found for this URL.
      </p>
    );
  }

  if (loaded.status === "error") {
    return (
      <p className="rounded border border-[#7f1d1d] bg-[#3a1d1d] px-4 py-3 text-sm text-[#fecaca]">
        {loaded.message}
      </p>
    );
  }

  const { scenario, result } = loaded;

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-[#2a3a52] bg-[#121a2b] p-5 shadow-sm">
        <h1 className="text-2xl font-semibold">{scenario.name}</h1>
        <p className="mt-2 text-sm text-[#9aabc0]">
          Saved on {new Date(scenario.createdAt).toLocaleString("en-IN")}
        </p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[#9aabc0]">Users</dt>
            <dd className="font-medium">{scenario.users}</dd>
          </div>
          <div>
            <dt className="text-[#9aabc0]">Traffic template</dt>
            <dd className="font-medium">{scenario.trafficTemplate}</dd>
          </div>
          <div>
            <dt className="text-[#9aabc0]">Storage</dt>
            <dd className="font-medium">{scenario.storageGB} GB</dd>
          </div>
          <div>
            <dt className="text-[#9aabc0]">Data transfer out</dt>
            <dd className="font-medium">{scenario.dataOutGB} GB</dd>
          </div>
          <div>
            <dt className="text-[#9aabc0]">OS-level control</dt>
            <dd className="font-medium">{scenario.osControl ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt className="text-[#9aabc0]">Data must stay on campus</dt>
            <dd className="font-medium">{scenario.campusData ? "Yes" : "No"}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm">
          Shareable URL: <code>/scenario/{scenario.id}</code>
        </p>
      </section>
      <EstimateResults result={result} />
    </div>
  );
}

export default function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm text-[#7eb0ea] hover:underline">
        Back to advisor
      </Link>
      <Suspense fallback={<p className="text-sm text-[#9aabc0]">Loading scenario...</p>}>
        <ScenarioContent params={params} />
      </Suspense>
    </div>
  );
}
