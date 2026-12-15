import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AnimatedCursor } from "./components/AnimatedCursor";
import { Article } from "./components/Article";
import { Background } from "./components/Background";
import { Wordmark } from "./components/Brand";
import { BrowserWindow } from "./components/BrowserWindow";
import { Camera, type CameraKeyframe } from "./components/Camera";
import { ExtensionPanel } from "./components/ExtensionPanel";
import { ReportPage } from "./components/ReportPage";
import { browserLayout, clamp, demoTiming, ease, popupPoint } from "./motion";
import demo from "./scienceDirectDemo.json";
import "./style.css";
import "./product.css";

const cameraShots = [
  { at: 0, focus: { x: 960, y: 545 }, scale: 0.95 },
  { at: demoTiming.panelOpens, focus: { x: 970, y: 539 }, scale: 1.015 },
  { at: demoTiming.ratingAppears, focus: { x: 1322, y: 538 }, scale: 1.22 },
  { at: 9.6, focus: { x: 1360, y: 554 }, scale: 1.25 },
  { at: demoTiming.reportOpens, focus: { x: 1368, y: 560 }, scale: 1.23 },
  { at: 19.55, focus: { x: 962, y: 540 }, scale: 1.055 },
  { at: 25.5, focus: { x: 973, y: 542 }, scale: 1.078 },
  { at: 33.25, focus: { x: 980, y: 545 }, scale: 1.09 },
  { at: 35.4, focus: { x: 970, y: 539 }, scale: 1.06 },
  { at: demoTiming.pullBack, focus: { x: 968, y: 539 }, scale: 1.075 },
  { at: demoTiming.browserEnds, focus: { x: 960, y: 540 }, scale: 0.87 },
] as const satisfies readonly [
  CameraKeyframe,
  CameraKeyframe,
  ...CameraKeyframe[],
];

const reactionButton = popupPoint(160, 411);
const reportButton = popupPoint(160, 309);
const articleAddress = demo.url.replace(/^https:\/\/www\./, "");
const reportAddress = demo.review.reportUrl.replace(/^http:\/\//, "");

const BrowserDemo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;
  const arrival = spring({
    frame,
    fps,
    durationInFrames: Math.round(1.2 * fps),
    config: { damping: 24, stiffness: 95 },
  });
  const departure = interpolate(
    seconds,
    [demoTiming.pullBack + 0.25, demoTiming.browserEnds],
    [0, 1],
    ease,
  );
  const shade = interpolate(
    seconds,
    [demoTiming.panelOpens, 4.2, 8.6, 16.1],
    [0, 0.13, 0.21, 0.23],
    ease,
  );
  const reportTab = seconds >= demoTiming.reportOpens;
  const reportReveal = interpolate(
    seconds,
    [demoTiming.reportOpens, demoTiming.reportOpens + 0.65],
    [0, 1],
    ease,
  );

  return (
    <Camera keyframes={cameraShots}>
      <AbsoluteFill className="browser-stage">
        <div
          className="browser-rig"
          style={{
            width: browserLayout.width,
            height: browserLayout.height,
            translate: `0 ${interpolate(arrival, [0, 1], [115, 0]) + departure * 68}px`,
            scale: `${interpolate(arrival, [0, 1], [0.91, 1]) - departure * 0.04}`,
            opacity:
              interpolate(arrival, [0, 0.76], [0, 1], clamp) * (1 - departure),
          }}
        >
          <BrowserWindow
            tabTitle="Twelve-month all-cause mortality"
            address={reportTab ? reportAddress : articleAddress}
            toolbarRated={seconds >= demoTiming.ratingAppears && !reportTab}
            panelOpen={seconds >= demoTiming.panelOpens && !reportTab}
            reportTab={reportTab}
            overlay={
              <>
                <div className="article-shade" style={{ opacity: shade }} />
                <Sequence
                  name="ScienceDirect loading and rating"
                  from={demoTiming.panelOpens * fps}
                  durationInFrames={Math.round(
                    (demoTiming.reportOpens - demoTiming.panelOpens) * fps,
                  )}
                  layout="none"
                >
                  <ExtensionPanel />
                </Sequence>
                <Sequence
                  name="BAware ScienceDirect report"
                  from={Math.round(demoTiming.reportOpens * fps)}
                  layout="none"
                >
                  <ReportPage opacity={reportReveal} />
                </Sequence>
              </>
            }
          >
            <Article />
          </BrowserWindow>
          <AnimatedCursor
            legs={[
              {
                from: demoTiming.reactionMove,
                to: demoTiming.reactionClick - 0.22,
                path: [
                  { x: 1535, y: 795 },
                  { x: 1541, y: 753 },
                  { x: 1420, y: 689 },
                  reactionButton,
                ],
                tilt: -13,
              },
              {
                from: demoTiming.reactionClick + 0.45,
                to: demoTiming.reactionClick + 1.3,
                path: [
                  reactionButton,
                  { x: 1334, y: 680 },
                  { x: 1371, y: 698 },
                  { x: 1393, y: 709 },
                ],
                tilt: 12,
              },
              {
                from: demoTiming.reportMove,
                to: demoTiming.reportClick - 0.25,
                path: [
                  { x: 1393, y: 709 },
                  { x: 1463, y: 654 },
                  { x: 1385, y: 564 },
                  reportButton,
                ],
                tilt: -16,
              },
            ]}
            clicks={[demoTiming.reactionClick, demoTiming.reportClick]}
            fadeOut={demoTiming.reportOpens - 0.14}
          />
        </div>
      </AbsoluteFill>
    </Camera>
  );
};

export const BAwareLaunch = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const openingFrames = Math.round(1.5 * fps);
  const closingFrames = Math.round(1.3 * fps);

  return (
    <AbsoluteFill className="launch">
      <Background />
      <Sequence name="Opening wordmark" durationInFrames={openingFrames}>
        <Wordmark />
      </Sequence>
      <Sequence
        name="Browser demonstration"
        from={openingFrames}
        durationInFrames={Math.round(demoTiming.browserEnds * fps)}
      >
        <BrowserDemo />
      </Sequence>
      <Sequence
        name="Closing wordmark"
        from={durationInFrames - closingFrames}
        durationInFrames={closingFrames}
      >
        <Wordmark closing />
      </Sequence>
    </AbsoluteFill>
  );
};
