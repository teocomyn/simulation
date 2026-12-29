"use client";

import { useState } from "react";

/** Ouvre le partage du téléphone quand il existe, sinon copie l'adresse. */
export function ShareResult({ href, text }: { href: string; text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function share() {
    const url = `${window.location.origin}${href}`;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.share === "function") {
      try {
        await navigator.share({ text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2400);
  }

  return (
    <button type="button" className="btn btn-primary" onClick={share}>
      <span aria-live="polite">
        {state === "copied" ? "Lien copié" : state === "failed" ? "Copie refusée par le navigateur" : "Partager ce résultat"}
      </span>
    </button>
  );
}
