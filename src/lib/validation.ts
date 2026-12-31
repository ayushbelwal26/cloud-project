import { TRAFFIC_TEMPLATES } from "@/config/cloud-config";
import type {
  TrafficTemplateId,
  ValidationIssue,
  WorkloadInput,
} from "@/types";

const TEMPLATE_IDS: TrafficTemplateId[] = [
  "college-erp",
  "food-delivery",
  "custom",
];

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseNumber(value: unknown): number | null {
  if (isFiniteNumber(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return null;
}

function parseBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }
  if (value === "true" || value === "yes" || value === "Yes") {
    return true;
  }
  if (value === "false" || value === "no" || value === "No") {
    return false;
  }
  return null;
}

export function isTrafficTemplateId(value: unknown): value is TrafficTemplateId {
  return typeof value === "string" && TEMPLATE_IDS.includes(value as TrafficTemplateId);
}

export function trafficForTemplate(
  template: TrafficTemplateId,
  customTraffic?: number[],
): number[] | null {
  if (template === "college-erp") {
    return [...TRAFFIC_TEMPLATES["college-erp"].traffic];
  }
  if (template === "food-delivery") {
    return [...TRAFFIC_TEMPLATES["food-delivery"].traffic];
  }
  if (customTraffic && customTraffic.length === 24) {
    return customTraffic;
  }
  return null;
}

export function validateTrafficArray(traffic: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!Array.isArray(traffic)) {
    issues.push({
      field: "traffic",
      message: "Traffic must be a list of 24 hourly request values.",
    });
    return issues;
  }

  if (traffic.length !== 24) {
    issues.push({
      field: "traffic",
      message: "Custom traffic must contain exactly 24 hourly values (Hour 00 to Hour 23).",
    });
  }

  traffic.forEach((value, index) => {
    const parsed = parseNumber(value);
    if (parsed === null) {
      issues.push({
        field: `traffic[${index}]`,
        message: `Hour ${String(index).padStart(2, "0")} must be a number.`,
      });
      return;
    }
    if (parsed < 0) {
      issues.push({
        field: `traffic[${index}]`,
        message: `Hour ${String(index).padStart(2, "0")} cannot be negative.`,
      });
    }
  });

  return issues;
}

export function validateWorkloadInput(raw: unknown): {
  ok: true;
  data: WorkloadInput;
} | {
  ok: false;
  issues: ValidationIssue[];
} {
  const issues: ValidationIssue[] = [];

  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      issues: [{ field: "body", message: "Request body must be a JSON object." }],
    };
  }

  const body = raw as Record<string, unknown>;

  const users = parseNumber(body.users);
  if (users === null) {
    issues.push({ field: "users", message: "Number of users is required." });
  } else if (users <= 0) {
    issues.push({
      field: "users",
      message: "Number of users must be greater than zero.",
    });
  } else if (!Number.isInteger(users)) {
    issues.push({
      field: "users",
      message: "Number of users must be a whole number.",
    });
  }

  if (!isTrafficTemplateId(body.trafficTemplate)) {
    issues.push({
      field: "trafficTemplate",
      message: "Traffic template must be college-erp, food-delivery, or custom.",
    });
  }

  const storageGB = parseNumber(body.storageGB);
  if (storageGB === null) {
    issues.push({
      field: "storageGB",
      message: "Storage requirement is required.",
    });
  } else if (storageGB < 0) {
    issues.push({
      field: "storageGB",
      message: "Storage cannot be negative.",
    });
  }

  const dataOutGB = parseNumber(body.dataOutGB);
  if (dataOutGB === null) {
    issues.push({
      field: "dataOutGB",
      message: "Monthly outgoing data transfer is required.",
    });
  } else if (dataOutGB < 0) {
    issues.push({
      field: "dataOutGB",
      message: "Data transfer cannot be negative.",
    });
  }

  const osControl = parseBoolean(body.osControl);
  if (osControl === null) {
    issues.push({
      field: "osControl",
      message: "Please choose whether OS-level control is required.",
    });
  }

  const campusData = parseBoolean(body.campusData);
  if (campusData === null) {
    issues.push({
      field: "campusData",
      message: "Please choose whether data must stay on campus.",
    });
  }

  let traffic: number[] | null = null;
  if (isTrafficTemplateId(body.trafficTemplate)) {
    if (body.trafficTemplate === "custom") {
      issues.push(...validateTrafficArray(body.traffic));
      if (Array.isArray(body.traffic) && body.traffic.length === 24) {
        const parsedTraffic = body.traffic.map((value) => parseNumber(value));
        if (parsedTraffic.every((value) => value !== null && value >= 0)) {
          traffic = parsedTraffic as number[];
        }
      }
    } else if (body.traffic === undefined) {
      traffic = trafficForTemplate(body.trafficTemplate);
    } else {
      issues.push(...validateTrafficArray(body.traffic));
      const expected = trafficForTemplate(body.trafficTemplate);
      if (Array.isArray(body.traffic) && expected) {
        const parsedTraffic = body.traffic.map((value) => parseNumber(value));
        const matchesTemplate =
          parsedTraffic.length === 24 &&
          parsedTraffic.every(
            (value, index) => value !== null && value === expected[index],
          );
        if (!matchesTemplate && issues.filter((issue) => issue.field.startsWith("traffic")).length === 0) {
          issues.push({
            field: "traffic",
            message:
              "Traffic values must match the selected predefined template, or choose Custom.",
          });
        } else if (matchesTemplate) {
          traffic = expected;
        }
      }
    }
  }

  if (issues.length > 0) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    data: {
      users: users as number,
      trafficTemplate: body.trafficTemplate as TrafficTemplateId,
      traffic: traffic as number[],
      storageGB: storageGB as number,
      dataOutGB: dataOutGB as number,
      osControl: osControl as boolean,
      campusData: campusData as boolean,
    },
  };
}

export function validateScenarioName(name: unknown): ValidationIssue | null {
  if (typeof name !== "string" || name.trim() === "") {
    return { field: "name", message: "Scenario name is required." };
  }
  if (name.trim().length > 80) {
    return {
      field: "name",
      message: "Scenario name must be 80 characters or fewer.",
    };
  }
  return null;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}
