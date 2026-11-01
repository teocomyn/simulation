import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../timeline.json";
import { CanvasLayer, Caption, DISPLAY, FilmGrain, Flash, MONO } from "./components";
import {
  drawBlueLines,
  drawEye,
  drawFigure,
  drawGalaxy,
  drawLattice,
  drawMicroscope,
  drawMri,
  drawRedWipe,
  drawStars,
  drawStatic,
  drawWireSphere,
  IrisMode,
} from "./lib/draw";

export const TOTAL_FRAMES = timeline.scenes.reduce((n, s) => n + s.frames, 0);

const useVertical = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

/* ------------------------------------------------------------------ */
/* Plans visuels réutilisés                                            */
/* ------------------------------------------------------------------ */

const Sphere: React.FC<{ dim?: number }> = ({ dim = 0 }) => (
  <CanvasLayer
    draw={(ctx, w, h, f) => {
      const s = Math.min(w, h);
      drawWireSphere(ctx, w, h, f, { radius: s * 0.34, color: "#ff5a1f" });
      drawFigure(ctx, w / 2, h / 2, s * 0.09, -1.1 + f * 0.03, "#f2f2f2");
      if (dim) {
        ctx.fillStyle = `rgba(0,0,0,${dim})`;
        ctx.fillRect(0, 0, w, h);
      }
    }}
  />
);
const BlueLines: React.FC<{ dim?: number }> = ({ dim = 0 }) => (
  <CanvasLayer
    draw={(ctx, w, h, f) => {
      drawBlueLines(ctx, w, h, f);
      if (dim) {
        ctx.fillStyle = `rgba(0,0,0,${dim})`;
        ctx.fillRect(0, 0, w, h);
      }
    }}
  />
);
const Microscope: React.FC = () => <CanvasLayer draw={(ctx, w, h, f) => drawMicroscope(ctx, w, h, f)} />;
const Lattice: React.FC<{ dim?: number }> = ({ dim }) => <CanvasLayer draw={(ctx, w, h, f) => drawLattice(ctx, w, h, f, { dim })} />;
const Static: React.FC = () => <CanvasLayer draw={(ctx, w, h, f) => drawStatic(ctx, w, h, f)} />;
const Mri: React.FC<{ zoomFrom: number; zoomTo: number; tint?: "gray" | "blue"; frames: number }> = ({ zoomFrom, zoomTo, tint, frames }) => (
  <CanvasLayer
    draw={(ctx, w, h, f) =>
      drawMri(ctx, w, h, f, { zoom: interpolate(f, [0, frames], [zoomFrom, zoomTo], { extrapolateRight: "clamp" }), tint })
    }
  />
);
const GalaxyShot: React.FC<{ radiusFrom: number; radiusTo: number; frames: number; figure?: boolean }> = ({ radiusFrom, radiusTo, frames, figure = true }) => (
  <CanvasLayer
    draw={(ctx, w, h, f) => {
      ctx.fillStyle = "#020208";
      ctx.fillRect(0, 0, w, h);
      drawStars(ctx, w, h, f);
      const s = Math.min(w, h);
      const k = interpolate(f, [0, frames], [radiusFrom, radiusTo], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
      drawGalaxy(ctx, w / 2, h / 2, s * k, f);
      if (figure) drawFigure(ctx, w / 2, h / 2, s * 0.05 * (k / radiusFrom) ** 0.6, -1.4 + f * 0.02, "#050505");
    }}
  />
);
const Eye: React.FC<{ open: (f: number) => number; mode: (f: number) => IrisMode; zoom: (f: number) => number }> = ({ open, mode, zoom }) => (
  <CanvasLayer draw={(ctx, w, h, f) => drawEye(ctx, w, h, f, { open: open(f), mode: mode(f), zoom: zoom(f) })} />
);

/** Montage très rapide : un plan toutes les `every` images. */
const Montage: React.FC<{ shots: React.ReactNode[]; every: number }> = ({ shots, every }) => {
  const f = useCurrentFrame();
  const i = Math.min(shots.length - 1, Math.floor(f / every));
  return (
    <AbsoluteFill>
      {shots[i]}
      {f % every === 0 && f > 0 ? <Flash color="rgba(255,255,255,0.55)" /> : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scènes                                                               */
/* ------------------------------------------------------------------ */

const EyeOpen: React.FC = () => (
  <Eye
    open={(f) => interpolate(f, [0, 20], [0.02, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })}
    mode={() => "bw"}
    zoom={(f) => interpolate(f, [0, 24], [1.18, 1.12])}
  />
);

const EyeQuestion: React.FC = () => {
  const vertical = useVertical();
  return (
    <AbsoluteFill>
      <Eye
        open={() => 1}
        mode={(f) => (f < 34 ? "bw" : f < 38 ? "red" : f < 40 ? "bw" : f < 46 ? "red" : "clock")}
        zoom={(f) => interpolate(f, [0, 54], [1.12, 1.32])}
      />
      <Caption lines={["Sommes-nous dans une simulation ?"]} y={vertical ? 0.82 : 0.83} size={vertical ? 0.95 : 0.85} start={3} />
    </AbsoluteFill>
  );
};

const WrongQuestion: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#f1f1ec" }}>
      <CanvasLayer
        draw={(ctx, w, h, fr) => {
          ctx.globalAlpha = 0.08;
          drawStatic(ctx, w, h, fr);
        }}
      />
      {f < 2 ? <Flash /> : null}
      <Caption lines={["Mauvaise question."]} size={1.15} color="#0b0b0b" scrim={false} start={2} />
    </AbsoluteFill>
  );
};

const Bostrom: React.FC = () => (
  <AbsoluteFill>
    <Sphere dim={0.55} />
    <Caption lines={["Bostrom ne dit pas", "qu'on y est."]} />
  </AbsoluteFill>
);

const Equation: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const base = vertical ? width * 0.05 : height * 0.075;
  const red = f >= 24;
  const underline = interpolate(f, [24, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = f >= 24 && f < 28 ? (f % 2 ? 6 : -6) : 0;
  return (
    <AbsoluteFill>
      <Lattice dim={0.35} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translateX(${shake}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: base, color: "#ffffff", whiteSpace: "nowrap", marginTop: vertical ? -height * 0.12 : -height * 0.14 }}>
          P( simulé{" "}
          <span style={{ color: red ? "#ff2a2a" : "#ffffff", position: "relative" }}>
            | conditions
            <span
              style={{
                position: "absolute",
                left: 0,
                bottom: -base * 0.12,
                height: base * 0.07,
                width: `${underline * 100}%`,
                background: "#ff2a2a",
              }}
            />
          </span>{" "}
          ) ≈ 1
        </div>
      </AbsoluteFill>
      <Caption lines={["Une probabilité", "conditionnelle."]} y={vertical ? 0.6 : 0.66} size={0.8} start={30} accent={{ line: 1, color: "#ff2a2a" }} />
    </AbsoluteFill>
  );
};

const Conditions: React.FC = () => (
  <AbsoluteFill>
    <BlueLines dim={0.45} />
    <Sequence durationInFrames={24} layout="none">
      <Caption lines={["Les conditions ?"]} />
    </Sequence>
    <Sequence from={24} layout="none">
      <Caption lines={["Personne ne sait", "si elles sont vraies."]} size={0.9} />
    </Sequence>
  </AbsoluteFill>
);

const Lock: React.FC = () => (
  <AbsoluteFill>
    <Lattice dim={0.7} />
    <Caption lines={["Le verrou", "n'est pas la physique."]} size={0.9} />
  </AbsoluteFill>
);

const Consciousness: React.FC = () => {
  const vertical = useVertical();
  return (
    <AbsoluteFill>
      <Mri zoomFrom={1} zoomTo={1.12} frames={66} />
      <Caption lines={["C'est la", "conscience."]} y={vertical ? 0.86 : 0.84} size={vertical ? 1 : 0.8} accent={{ line: 1, color: "#ff2a2a" }} start={6} />
    </AbsoluteFill>
  );
};

const Feel: React.FC = () => {
  const vertical = useVertical();
  return (
    <AbsoluteFill>
      <Mri zoomFrom={1.15} zoomTo={1.34} tint="blue" frames={60} />
      <Caption lines={["Personne ne sait", "si un calcul", "peut ressentir."]} y={vertical ? 0.84 : 0.83} size={vertical ? 0.8 : 0.62} />
    </AbsoluteFill>
  );
};

const RedWipe: React.FC = () => (
  <AbsoluteFill>
    <Static />
    <CanvasLayer draw={(ctx, w, h, f) => drawRedWipe(ctx, w, h, f / 16)} />
  </AbsoluteFill>
);

const Question: React.FC = () => {
  const vertical = useVertical();
  return (
    <AbsoluteFill>
      <GalaxyShot radiusFrom={0.55} radiusTo={1.25} frames={96} />
      <Sequence durationInFrames={30} layout="none">
        <Caption lines={["La vraie question :"]} y={vertical ? 0.2 : 0.18} size={0.8} />
      </Sequence>
      <Sequence from={30} layout="none">
        <Caption
          lines={["Quel est le niveau", "le plus fondamental", "de la réalité ?"]}
          y={vertical ? 0.8 : 0.78}
          size={vertical ? 0.82 : 0.66}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const u = vertical ? width : height;
  const fade = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#020205" }}>
      <CanvasLayer
        draw={(ctx, w, h, fr) => {
          ctx.globalAlpha = 0.5;
          drawStars(ctx, w, h, fr, 400);
          ctx.globalAlpha = 1;
          const s = Math.min(w, h);
          drawFigure(ctx, w / 2 + Math.sin(fr * 0.05) * s * 0.02, interpolate(fr, [0, 54], [h * 0.12, h * 0.3]), s * 0.05, fr * 0.06, "#e9e9e6");
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: fade, textAlign: "center", gap: u * 0.03, padding: `0 ${u * 0.06}px` }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: u * 0.078, letterSpacing: "0.14em", color: "#ffffff", marginTop: vertical ? height * 0.08 : height * 0.12 }}>
          DOSSIER SIMULATION
        </div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: u * 0.046, color: "#c9d6dc", maxWidth: u * 0.9 }}>
          Nous cherchons la vérité, pas la simulation.
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: u * 0.052, color: "#5ad2f4", marginTop: u * 0.02 }}>simulation42.vercel.app</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const EyeClose: React.FC = () => {
  const f = useCurrentFrame();
  const black = interpolate(f, [20, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Eye
        open={(fr) => interpolate(fr, [2, 18], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) })}
        mode={() => "bw"}
        zoom={(fr) => interpolate(fr, [0, 30], [1.25, 1.15])}
      />
      <AbsoluteFill style={{ background: `rgba(0,0,0,${black})` }} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = {
  eyeOpen: EyeOpen,
  eyeQuestion: EyeQuestion,
  static1: Static,
  wrongQuestion: WrongQuestion,
  montageA: () => <Montage every={7} shots={[<Sphere key="a" />, <BlueLines key="b" />, <Microscope key="c" />, <Lattice key="d" />, <Mri key="e" zoomFrom={1} zoomTo={1.1} frames={7} />, <GalaxyShot key="f" radiusFrom={0.5} radiusTo={0.6} frames={7} />]} />,
  bostrom: Bostrom,
  equation: Equation,
  conditions: Conditions,
  montageB: () => <Montage every={8} shots={[<Lattice key="a" />, <Microscope key="b" />, <Sphere key="c" />, <Static key="d" />]} />,
  lock: Lock,
  consciousness: Consciousness,
  feel: Feel,
  redWipe: RedWipe,
  question: Question,
  endCard: EndCard,
  eyeClose: EyeClose,
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Series>
      {timeline.scenes.map((s) => {
        const Scene = SCENES[s.id];
        return (
          <Series.Sequence key={s.id} durationInFrames={s.frames} premountFor={15}>
            <Scene />
          </Series.Sequence>
        );
      })}
    </Series>
    <FilmGrain />
    <Audio src={staticFile("sound.wav")} />
  </AbsoluteFill>
);
