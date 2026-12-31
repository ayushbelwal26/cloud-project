import Link from "next/link";
import { Suspense } from "react";
import { CopyScenarioLink } from "@/components/CopyScenarioLink";
import { EstimateResults } from "@/components/EstimateResults";
import { serverApiUrl } from "@/lib/api";
import { buildEstimate } from "@/lib/calculations";
import {
  DatabaseError,
  getScenarioById,
  scenarioToWorkload,
} from "@/lib/database";
import { isUuid } from "@/lib/validation";
import type { EstimateResult, SavedScenario } from "@/types";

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
      <p className="rounded-xl border border-[#dfb4b0] bg-[#fbeae8] px-4 py-3 text-sm font-medium text-[#a3332d]">
        This scenario ID is invalid.
      </p>
    );
  }

  if (loaded.status === "missing") {
    return (
      <p className="rounded-xl border border-[#dfb4b0] bg-[#fbeae8] px-4 py-3 text-sm font-medium text-[#a3332d]">
        No saved scenario was found for this URL.
      </p>
    );
  }

  if (loaded.status === "error") {
    return (
      <p className="rounded-xl border border-[#dfb4b0] bg-[#fbeae8] px-4 py-3 text-sm font-medium text-[#a3332d]">
        {loaded.message}
      </p>
    );
  }

  const { scenario, result } = loaded;
  const sharePath = `/scenario/${scenario.id}`;

  return (
    <div className="space-y-8">
      <section className="beige-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-[#e4d8c3] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-3 py-0.5 text-xs font-semibold text-[#2f6b56]">
              Saved Scenario Dossier
            </span>
            <h1 className="font-display mt-2 text-3xl font-semibold text-[#231f1a]">
              {scenario.name}
            </h1>
            <p className="mt-1 text-xs text-[#695e4f]">
              Saved on {new Date(scenario.createdAt).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyScenarioLink path={sharePath} />
            <Link
              href="/compare"
              className="rounded-lg bg-[#231f1a] px-3 py-1.5 text-xs font-semibold text-[#fcf9f2] hover:bg-[#3a332b]"
            >
              Compare scenarios
            </Link>
          </div>
        </div>

        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3">
            <dt className="text-xs text-[#695e4f]">Users</dt>
            <dd className="mt-1 font-semibold tabular-nums text-[#231f1a]">
              {scenario.users}
            </dd>
          </div>
          <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3">
            <dt className="text-xs text-[#695e4f]">Traffic curve</dt>
            <dd className="mt-1 font-semibold text-[#231f1a]">
              {scenario.trafficTemplate}
            </dd>
          </div>
          <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3">
            <dt className="text-xs text-[#695e4f]">Storage</dt>
            <dd className="mt-1 font-semibold tabular-nums text-[#231f1a]">
              {scenario.storageGB} GB
            </dd>
          </div>
          <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3">
            <dt className="text-xs text-[#695e4f]">Transfer out</dt>
            <dd className="mt-1 font-semibold tabular-nums text-[#231f1a]">
              {scenario.dataOutGB} GB
            </dd>
          </div>
          <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3">
            <dt className="text-xs text-[#695e4f]">OS control</dt>
            <dd className="mt-1 font-semibold text-[#231f1a]">
              {scenario.osControl ? "Yes" : "No"}
            </dd>
          </div>
          <div className="rounded-xl border border-[#d9ccb6] bg-[#f6f1e7] p-3">
            <dt className="text-xs text-[#695e4f]">On campus</dt>
            <dd className="mt-1 font-semibold text-[#231f1a]">
              {scenario.campusData ? "Yes" : "No"}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-[#695e4f]">
          Shareable path:{" "}
          <code className="rounded bg-[#ede4d3] px-2 py-0.5 font-mono text-[#231f1a]">
            {sharePath}
          </code>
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
    <div className="space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9a5b25] hover:underline"
      >
        ← Back to workload advisor
      </Link>
      <Suspense
        fallback={
          <div className="beige-card rounded-2xl p-6 text-sm text-[#695e4f]">
            Loading saved scenario...
          </div>
        }
      >
        <ScenarioContent params={params} />
      </Suspense>
    </div>
  );
}
