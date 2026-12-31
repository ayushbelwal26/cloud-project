import { corsPreflight, withCors } from "@/lib/cors";

export async function OPTIONS() {
  return corsPreflight();
}

export async function GET() {
  const rollNo = process.env.ROLL_NUMBER || "";
  const commit =
    process.env.RENDER_GIT_COMMIT ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.COMMIT_SHA ||
    "unknown";

  return withCors(
    Response.json({
      status: "ok",
      roll_no: rollNo,
      problem: 2,
      commit,
    }),
  );
}
