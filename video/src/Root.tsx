import React from "react";
import { Composition } from "remotion";
import { Film, TOTAL_FRAMES } from "./Film";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Vertical" component={Film} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Paysage" component={Film} durationInFrames={TOTAL_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
