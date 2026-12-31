function trimSlash(value: string): string {
  return value.replace(/\/$/, "");
}

export function apiUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL
    ? trimSlash(process.env.NEXT_PUBLIC_API_BASE_URL)
    : "";
  return `${base}${path}`;
}

export function serverApiUrl(path: string): string | null {
  const base =
    process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "";
  if (!base) {
    return null;
  }
  return `${trimSlash(base)}${path}`;
}
