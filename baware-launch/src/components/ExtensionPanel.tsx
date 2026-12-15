import type { CSSProperties } from "react";
import {
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { browserLayout, clamp, demoTiming, ease, pressScale } from "../motion";
import demo from "../scienceDirectDemo.json";
import { BrandIcon } from "./Brand";
import { TrafficLight } from "./TrafficLight";

const reactions = [
  {
    tone: "red",
    symbol: "×",
    label: "Feels fake",
    value: demo.popup.reactions.fake,
  },
  {
    tone: "yellow",
    symbol: "?",
    label: "Not sure",
    value: demo.popup.reactions.unsure,
  },
  {
    tone: "green",
    symbol: "✓",
    label: "Seems right",
    value: demo.popup.reactions.right,
  },
];

export const ExtensionPanel = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = spring({
    frame,
    fps,
    durationInFrames: Math.round(fps * 0.76),
    config: { damping: 21, stiffness: 130 },
  });
  const clickAt = (demoTiming.reportClick - demoTiming.panelOpens) * fps;
  const reactionAt = (demoTiming.reactionClick - demoTiming.panelOpens) * fps;
  const readyAt = Math.round(
    (demoTiming.ratingAppears - demoTiming.panelOpens) * fps,
  );
  const ratingFrame = frame - readyAt;
  const ready = ratingFrame >= 0;
  const { x, y, width, zoom } = browserLayout.panel;
  const ratingReveal = spring({
    frame: ratingFrame,
    fps,
    durationInFrames: Math.round(0.55 * fps),
    config: { damping: 24, stiffness: 130, overshootClamping: true },
  });
  const emphasis = interpolate(
    ratingFrame,
    [0, 0.65 * fps, 1.5 * fps, 3 * fps],
    [0, 0.55, 0.55, 0],
    ease,
  );
  const buttonHover = interpolate(
    frame,
    [clickAt - 0.35 * fps, clickAt],
    [0, 1],
    ease,
  );

  return (
    <Interactive.Div
      name="BAware extension popup"
      className="extension-panel"
      style={{
        width: width * zoom,
        maxHeight: ready
          ? interpolate(ratingReveal, [0, 1], [325 * zoom, 600 * zoom])
          : undefined,
        left: x,
        top: y,
        transformOrigin: `${browserLayout.toolbarButton.x - x}px 0`,
        opacity: interpolate(open, [0, 0.76], [0, 1], clamp),
        translate: `0 ${interpolate(open, [0, 1], [-17, 0])}px`,
        scale: `${interpolate(open, [0, 1], [0.91, 1])}`,
      }}
    >
      <div
        className="popup-surface"
        style={{ "--popup-width": `${width}px`, zoom } as CSSProperties}
      >
        <header>
          <BrandIcon size={20} sourceSize={32} />
          <strong>BAware</strong>
          <span id="site">sciencedirect.com</span>
        </header>
        <main>
          <section
            className="status"
            data-tone={ready ? demo.review.tone : "neutral"}
            data-preview={ready}
            aria-busy={!ready}
            aria-atomic="true"
            role="status"
          >
            <TrafficLight
              layout="popup"
              emphasis={emphasis}
              loadingOpacity={
                ready
                  ? undefined
                  : 0.67 + 0.33 * Math.cos((frame / fps) * Math.PI * 2)
              }
            />
            <p
              className="website-score"
              aria-label={`Demo score: ${demo.popup.score} out of 100`}
            >
              <span className="score-value">{demo.popup.score}</span>{" "}
              <span className="score-total">/ 100</span>
            </p>
            <p className="score-label">Trustworthiness</p>
            <p className="scope">Prepared demo rating</p>
            <h1>{ready ? demo.popup.headline : "Checking this page"}</h1>
            {!ready && (
              <p id="status-description">
                Looking for the claims in the demo review.
              </p>
            )}
          </section>
          <a
            className="check-link"
            href={demo.review.reportUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              scale: `${pressScale(frame, clickAt)}`,
              backgroundColor: `color-mix(in srgb, #263650 ${buttonHover * 100}%, #131d2e)`,
            }}
          >
            Check for yourself
          </a>
          <section
            className="community"
            aria-labelledby="community-title"
            hidden={!ready}
            style={{ opacity: ratingReveal }}
          >
            <h2 id="community-title">How does this page read to you?</h2>
            <div
              className="reactions"
              role="radiogroup"
              aria-labelledby="community-title"
            >
              {reactions.map(({ tone, symbol, label, value }) => (
                <div className="reaction" data-tone={tone} key={tone}>
                  <label>
                    <input
                      type="radio"
                      name="reaction"
                      checked={tone === "yellow" && frame >= reactionAt}
                      readOnly
                    />
                    <span
                      className="reaction-icon"
                      aria-hidden
                      style={{
                        scale:
                          tone === "yellow"
                            ? `${pressScale(frame, reactionAt)}`
                            : undefined,
                      }}
                    >
                      {symbol}
                    </span>
                    {label}
                  </label>
                  <span className="reaction-total">{value}</span>
                </div>
              ))}
            </div>
            <p className="community-meta">{demo.popup.reactions.votes}</p>
          </section>
        </main>
        <footer>
          <a href={demo.review.reportUrl} target="_blank" rel="noreferrer">
            View details on the BAware website
          </a>
        </footer>
      </div>
    </Interactive.Div>
  );
};
