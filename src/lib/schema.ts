import {
  boolean,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
} from "drizzle-orm/pg-core";
import type { CostBreakdown, TrafficTemplateId } from "@/types";

export const scenarios = pgTable("scenarios", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  users: integer("users").notNull(),
  trafficTemplate: text("traffic_template").$type<TrafficTemplateId>().notNull(),
  traffic: jsonb("traffic").$type<number[]>().notNull(),
  storageGb: numeric("storage_gb", { precision: 12, scale: 2 }).notNull(),
  dataOutGb: numeric("data_out_gb", { precision: 12, scale: 2 }).notNull(),
  osControl: boolean("os_control").notNull(),
  campusData: boolean("campus_data").notNull(),
  recommendedServiceModel: text("recommended_service_model").notNull(),
  recommendedDeploymentModel: text("recommended_deployment_model").notNull(),
  costBreakdown: jsonb("cost_breakdown").$type<CostBreakdown>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
