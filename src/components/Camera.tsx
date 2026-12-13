import type { ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp, type Point } from "../motion";

export type CameraKeyframe = { at: number; focus: Point; scale: number };

export const Camera = ({
  keyframes,
  children,
}: {
  keyframes: readonly [CameraKeyframe, CameraKeyframe, ...CameraKeyframe[]];
  children: ReactNode;
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const times = keyframes.map(({ at }) => at * fps);
  const easing = Easing.bezier(0.42, 0, 0.25, 1);
  const scale = interpolate(
    frame,
    times,
    keyframes.map((shot) => shot.scale),
    { ...clamp, easing, output: "perceptual-scale" },
  );
  const focusX = interpolate(
    frame,
    times,
    keyframes.map(({ focus }) => focus.x),
    { ...clamp, easing },
  );
  const focusY = interpolate(
    frame,
    times,
    keyframes.map(({ focus }) => focus.y),
    { ...clamp, easing },
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: "0 0",
          transform: `translate(${width / 2 - focusX * scale}px, ${height / 2 - focusY * scale}px) scale(${scale})`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
