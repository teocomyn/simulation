import type { Asked } from "@/lib/data/asked";
import { statusClass } from "@/lib/status";

/** Verdict d'une question, dans la couleur des étiquettes du corpus. */
export function VerdictTag({ tone, children }: { tone: Asked["tone"]; children: string }) {
  return (
    <span className={`inline-block border px-2.5 py-1 text-sm font-medium ${statusClass[tone]}`}>{children}</span>
  );
}
