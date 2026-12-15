import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, pressScale, type Point } from "../motion";

type CursorLeg = {
  from: number;
  to: number;
  path: readonly [Point, Point, Point, Point];
  tilt?: number;
};

const curvePoint = (path: CursorLeg["path"], t: number) => {
  const [start, controlA, controlB, end] = path;
  const u = 1 - t;
  return {
    x:
      u ** 3 * start.x +
      3 * u ** 2 * t * controlA.x +
      3 * u * t ** 2 * controlB.x +
      t ** 3 * end.x,
    y:
      u ** 3 * start.y +
      3 * u ** 2 * t * controlA.y +
      3 * u * t ** 2 * controlB.y +
      t ** 3 * end.y,
  };
};

export const AnimatedCursor = ({
  legs,
  clicks,
  fadeOut,
}: {
  legs: readonly [CursorLeg, ...CursorLeg[]];
  clicks: readonly number[];
  fadeOut: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;
  let leg = legs[0];
  for (const candidate of legs) {
    if (seconds < candidate.from) {
      break;
    }
    leg = candidate;
  }
  const progress = interpolate(seconds, [leg.from, leg.to], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.39, 0.06, 0.24, 0.99),
  });
  const position = curvePoint(leg.path, progress);
  const click = clicks.find((at) => Math.abs(seconds - at) < 0.42);
  const sinceClick = click === undefined ? -1 : seconds - click;
  const ring = interpolate(sinceClick, [0, 0.38], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <span
      aria-hidden
      className="cursor"
      style={{
        left: position.x,
        top: position.y,
        opacity: interpolate(
          seconds,
          [legs[0].from, legs[0].from + 0.24, fadeOut, fadeOut + 0.34],
          [0, 1, 1, 0],
          clamp,
        ),
      }}
    >
      {sinceClick >= 0 && sinceClick < 0.38 && (
        <span
          className="cursor-ripple"
          style={{ scale: `${0.38 + ring}`, opacity: 0.85 * (1 - ring) }}
        />
      )}
      <span
        className="cursor-art"
        style={{
          rotate: `${(leg.tilt ?? 0) * Math.sin(progress * Math.PI)}deg`,
          scale: `${click === undefined ? 1 : pressScale(frame, click * fps)}`,
        }}
      >
        <span className="cursor-edge" />
        <span className="cursor-fill" />
      </span>
    </span>
  );
};
