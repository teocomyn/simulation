import { loadFont as loadDisplay } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, drawNoise, drawVignette } from "./lib/draw";

const display = loadDisplay("normal", { weights: ["700", "800"], subsets: ["latin", "latin-ext"] });
const mono = loadMono("normal", { weights: ["500"], subsets: ["latin", "latin-ext"] });

export const DISPLAY = display.fontFamily;
export const MONO = mono.fontFamily;

/** Calque canvas redessiné à chaque image. */
export const CanvasLayer: React.FC<{ draw: (ctx: Ctx, w: number, h: number, frame: number) => void }> = ({ draw }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.shadowBlur = 0;
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height, frame);
  });
  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};

/** Grain de pellicule et vignette, posés sur toute la vidéo. */
export const FilmGrain: React.FC = () => (
  <CanvasLayer
    draw={(ctx, w, h, f) => {
      drawNoise(ctx, w, h, f, { scale: 2, alpha: 0.09 });
      drawVignette(ctx, w, h, 0.55);
    }}
  />
);

type CaptionProps = {
  lines: string[];
  /** Position verticale du bloc, de 0 (haut) à 1 (bas). */
  y?: number;
  size?: number;
  color?: string;
  accent?: { line: number; color: string };
  mono?: boolean;
  /** Image locale d'apparition, pour enchaîner deux textes dans une scène. */
  start?: number;
  scrim?: boolean;
};

/**
 * Texte d'affirmation : apparition glitch (séparation RVB qui se résorbe
 * en six images), puis tenue stable.
 */
export const Caption: React.FC<CaptionProps> = ({ lines, y = 0.5, size = 1, color = "#ffffff", accent, mono = false, start = 0, scrim = true }) => {
  const frame = useCurrentFrame() - start;
  const { width, height } = useVideoConfig();
  if (frame < 0) return null;
  const vertical = height > width;
  const base = (vertical ? width * 0.085 : height * 0.085) * size;
  const split = interpolate(frame, [0, 6], [base * 0.12, 0], { extrapolateRight: "clamp" });
  const jitter = frame < 6 ? ((frame * 37) % 7) - 3 : 0;
  const opacity = interpolate(frame, [0, 2], [0, 1], { extrapolateRight: "clamp" });

  const block = (dx: number, tint?: string, blend?: React.CSSProperties["mixBlendMode"]) => (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: `${y * 100}%`,
        transform: `translate(${dx + jitter}px, -50%)`,
        padding: `0 ${vertical ? width * 0.07 : width * 0.1}px`,
        textAlign: "center",
        fontFamily: mono ? MONO : DISPLAY,
        fontWeight: mono ? 500 : 800,
        fontSize: base,
        lineHeight: 1.08,
        letterSpacing: mono ? "0" : "-0.02em",
        color: tint ?? color,
        mixBlendMode: blend,
        opacity: tint ? Math.min(1, split / (base * 0.05)) * opacity : opacity,
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ color: !tint && accent?.line === i ? accent.color : undefined }}>
          {l}
        </div>
      ))}
    </div>
  );

  return (
    <AbsoluteFill>
      {scrim ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse ${vertical ? "90% 30%" : "70% 45%"} at 50% ${y * 100}%, rgba(0,0,0,${color === "#ffffff" ? 0.55 : 0}), rgba(0,0,0,0) 70%)`,
          }}
        />
      ) : null}
      {split > 0.5 ? block(-split, "#ff2a2a", "screen") : null}
      {split > 0.5 ? block(split, "#22d3ff", "screen") : null}
      {block(0)}
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{ color?: string }> = ({ color = "#ffffff" }) => <AbsoluteFill style={{ background: color }} />;
