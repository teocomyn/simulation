import { ImageResponse } from "next/og";
import { ogFonts } from "./og-fonts";
import { SITE_NAME } from "./seo";

const size = { width: 1200, height: 630 };

/** La police embarquée ne contient pas certains symboles. */
function printable(value: string) {
  return value.replace(/≡/g, "équivaut à").replace(/★/g, "");
}

function clip(value: string, max: number) {
  const text = printable(value);
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

const TONES = { good: "#5ed9a8", warn: "#e8c36a", bad: "#f07178", info: "#5ad2f4" } as const;

export type OgCard = {
  kicker: string;
  corner?: string;
  title: string;
  body: string;
  /** Pastille de verdict, sous le titre. */
  verdict?: { label: string; tone: keyof typeof TONES };
  /** Grand chiffre affiché au-dessus du titre. */
  figure?: string;
};

/** Image de partage 1200 × 630 commune aux textes, aux questions et aux résultats. */
export async function ogCard({ kicker, corner = "", title, body, verdict, figure }: OgCard) {
  const titleSize = figure ? 44 : title.length > 62 ? 52 : title.length > 48 ? 54 : title.length > 30 ? 64 : 76;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "radial-gradient(ellipse at 18% 8%, #1b6ca8 0%, transparent 50%), radial-gradient(ellipse at 90% 92%, #0f3d50 0%, transparent 45%), #031c26",
          color: "#fffdf8",
          fontFamily: "Geist",
          padding: "68px 72px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: "0.18em", color: "#5ad2f4" }}>
          <div style={{ display: "flex" }}>{kicker.toUpperCase()}</div>
          <div style={{ display: "flex" }}>{corner.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {figure ? (
            <div style={{ display: "flex", fontSize: figure.length > 6 ? 120 : 170, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.04em" }}>
              {figure}
            </div>
          ) : null}
          <div style={{ display: "flex", fontSize: titleSize, fontWeight: 600, lineHeight: 1.12, maxWidth: 1040 }}>
            {printable(title)}
          </div>
          {verdict ? (
            <div style={{ display: "flex" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 30,
                  fontWeight: 600,
                  color: TONES[verdict.tone],
                  border: `2px solid ${TONES[verdict.tone]}`,
                  padding: "8px 20px",
                }}
              >
                {verdict.label}
              </div>
            </div>
          ) : null}
          {body ? (
            <div
              style={{
                display: "flex",
                fontSize: 30,
                lineHeight: 1.35,
                color: "#eaf9ff",
                opacity: 0.82,
                maxWidth: 1000,
                borderLeft: "4px solid #5ad2f4",
                paddingLeft: 24,
              }}
            >
              {clip(body, 170)}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#9ec8d6" }}>
          <div style={{ display: "flex", color: "#fffdf8", fontWeight: 600 }}>{SITE_NAME}</div>
          <div style={{ display: "flex" }}>Nous cherchons la vérité, pas la simulation.</div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
