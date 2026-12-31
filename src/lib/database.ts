import { neon, neonConfig } from "@neondatabase/serverless";
import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neonFetch } from "@/lib/neon-fetch";
import { scenarios } from "@/lib/schema";
import type {
  CostBreakdown,
  DeploymentModel,
  SavedScenario,
  ServiceModel,
  TrafficTemplateId,
  WorkloadInput,
} from "@/types";

export class DatabaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseError";
  }
}

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim().replace(/^["']|["']$/g, "");
  if (!url) {
    throw new DatabaseError(
      "DATABASE_URL is not set. Add your Neon connection string to the environment variables.",
    );
  }
  return url;
}

function getDb() {
  neonConfig.fetchFunction = neonFetch;
  const sql = neon(getDatabaseUrl());
  return { sql, db: drizzle({ client: sql }) };
}

function toDatabaseError(error: unknown): DatabaseError {
  if (error instanceof DatabaseError) {
    return error;
  }

  const message =
    error instanceof Error ? error.message : "Unknown database error.";
  return new DatabaseError(
    `Could not connect to Neon PostgreSQL. ${message}`,
  );
}

let tableReady = false;

export async function ensureScenarioTable(): Promise<void> {
  if (tableReady) {
    return;
  }

  try {
    const { sql } = getDb();
    await sql`
      CREATE TABLE IF NOT EXISTS scenarios (
        id UUID PRIMARY KEY,
        name TEXT NOT NULL,
        users INTEGER NOT NULL,
        traffic_template TEXT NOT NULL,
        traffic JSONB NOT NULL,
        storage_gb NUMERIC(12, 2) NOT NULL,
        data_out_gb NUMERIC(12, 2) NOT NULL,
        os_control BOOLEAN NOT NULL,
        campus_data BOOLEAN NOT NULL,
        recommended_service_model TEXT NOT NULL,
        recommended_deployment_model TEXT NOT NULL,
        cost_breakdown JSONB NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    tableReady = true;
  } catch (error) {
    throw toDatabaseError(error);
  }
}

function toNumber(value: string | number): number {
  return typeof value === "number" ? value : Number(value);
}

function mapScenario(row: typeof scenarios.$inferSelect): SavedScenario {
  return {
    id: row.id,
    name: row.name,
    users: row.users,
    trafficTemplate: row.trafficTemplate,
    traffic: row.traffic,
    storageGB: toNumber(row.storageGb),
    dataOutGB: toNumber(row.dataOutGb),
    osControl: row.osControl,
    campusData: row.campusData,
    recommendedServiceModel: row.recommendedServiceModel as ServiceModel,
    recommendedDeploymentModel: row.recommendedDeploymentModel as DeploymentModel,
    costBreakdown: row.costBreakdown,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : String(row.createdAt),
  };
}

export async function insertScenario(record: {
  id: string;
  name: string;
  input: WorkloadInput;
  recommendedServiceModel: ServiceModel;
  recommendedDeploymentModel: DeploymentModel;
  costBreakdown: CostBreakdown;
}): Promise<SavedScenario> {
  try {
    await ensureScenarioTable();
    const { db } = getDb();

    const inserted = await db
      .insert(scenarios)
      .values({
        id: record.id,
        name: record.name,
        users: record.input.users,
        trafficTemplate: record.input.trafficTemplate,
        traffic: record.input.traffic,
        storageGb: String(record.input.storageGB),
        dataOutGb: String(record.input.dataOutGB),
        osControl: record.input.osControl,
        campusData: record.input.campusData,
        recommendedServiceModel: record.recommendedServiceModel,
        recommendedDeploymentModel: record.recommendedDeploymentModel,
        costBreakdown: record.costBreakdown,
      })
      .returning();

    if (!inserted[0]) {
      throw new DatabaseError("The scenario could not be saved.");
    }

    return mapScenario(inserted[0]);
  } catch (error) {
    throw toDatabaseError(error);
  }
}

export async function listScenarios(): Promise<SavedScenario[]> {
  try {
    await ensureScenarioTable();
    const { db } = getDb();
    const rows = await db.select().from(scenarios).orderBy(desc(scenarios.createdAt));
    return rows.map(mapScenario);
  } catch (error) {
    throw toDatabaseError(error);
  }
}

export async function getScenarioById(id: string): Promise<SavedScenario | null> {
  try {
    await ensureScenarioTable();
    const { db } = getDb();
    const rows = await db.select().from(scenarios).where(eq(scenarios.id, id)).limit(1);
    return rows[0] ? mapScenario(rows[0]) : null;
  } catch (error) {
    throw toDatabaseError(error);
  }
}

export function scenarioToWorkload(scenario: SavedScenario): WorkloadInput {
  return {
    users: scenario.users,
    trafficTemplate: scenario.trafficTemplate as TrafficTemplateId,
    traffic: scenario.traffic,
    storageGB: scenario.storageGB,
    dataOutGB: scenario.dataOutGB,
    osControl: scenario.osControl,
    campusData: scenario.campusData,
  };
}
