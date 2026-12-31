"use client";

import { useState } from "react";

export function CopyScenarioLink({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const fullUrl =
      typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-lg border border-[#c4b397] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#231f1a] transition hover:border-[#9a5b25] hover:bg-[#f3e4d2]"
    >
      {copied ? "Copied URL" : "Copy shareable URL"}
    </button>
  );
}
