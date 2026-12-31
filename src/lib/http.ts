import { NextResponse } from "next/server";
import { withCors } from "@/lib/cors";
import { DatabaseError } from "@/lib/database";
import type { ValidationIssue } from "@/types";

export function jsonError(
  message: string,
  status: number,
  issues?: ValidationIssue[],
) {
  return withCors(
    NextResponse.json(
      issues ? { error: message, issues } : { error: message },
      { status },
    ),
  );
}

export function handleRouteError(error: unknown) {
  if (error instanceof DatabaseError) {
    return jsonError(error.message, 503);
  }

  console.error(error);
  const message =
    error instanceof Error
      ? error.message
      : "A server error occurred. Please try again after checking the database connection.";
  return jsonError(message, 500);
}
