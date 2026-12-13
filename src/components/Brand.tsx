import {
  AbsoluteFill,
  Img,
  Interactive,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp, ease } from "../motion";

export const BrandIcon = ({
  size,
  sourceSize = 128,
}: {
  size: number;
  sourceSize?: 32 | 128;
}) => (
  <Img
    src={staticFile(
      sourceSize === 32 ? "baware-icon32.png" : "baware-icon.png",
    )}
    alt=""
    style={{ width: size, height: size, display: "block" }}
  />
);

export const Wordmark = ({ closing = false }: { closing?: boolean }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const reveal = spring({
    frame,
    fps,
    durationInFrames: Math.round(fps * 0.58),
    config: { damping: 22, stiffness: 108, overshootClamping: true },
  });
  const exit = closing
    ? 0
    : interpolate(
        frame,
        [durationInFrames - 0.26 * fps, durationInFrames - 1],
        [0, 1],
        ease,
      );

  return (
    <AbsoluteFill
      className="wordmark"
      style={{
        opacity: interpolate(reveal, [0, 0.8], [0, 1], clamp) * (1 - exit),
        translate: `0 ${interpolate(reveal, [0, 1], [29, 0]) - 15 * exit}px`,
        scale: `${interpolate(reveal, [0, 1], [0.94, 1])}`,
      }}
    >
      <BrandIcon size={118} />
      <Interactive.Div name="BAware wordmark" style={{ fontSize: 128 }}>
        BAware
      </Interactive.Div>
    </AbsoluteFill>
  );
};
