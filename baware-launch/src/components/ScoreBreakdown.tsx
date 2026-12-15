import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, reportTiming } from "../motion";
import demo from "../scienceDirectDemo.json";
import { AnimatedCursor } from "./AnimatedCursor";

// The five illustrative factors from the ScienceDirect example in website/index.html.
const factors = [
  { label: "Claim accuracy", weight: 40, value: 52, tone: "yellow" },
  { label: "Source quality", weight: 25, value: 72, tone: "green" },
  { label: "AI-content signals", weight: 15, value: 35, tone: "red" },
  { label: "Transparency", weight: 10, value: 55, tone: "yellow" },
  { label: "Recency", weight: 10, value: 80, tone: "green" },
];

export const ScoreBreakdown = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;
  const expand = interpolate(
    seconds,
    [reportTiming.factorClick, reportTiming.factorClick + 0.6],
    [0, 1],
    ease,
  );

  return (
    <>
      <div className="section-intro">
        <span className="section-number">02</span>
        <h2 id="score-heading">Why {demo.popup.score}?</h2>
        <p>
          Five factors, each 0–100. Click a row to see what it measures and how
          this page scored.
        </p>
        <p className="meta section-disclosure">
          Demo report · values are illustrative
        </p>
      </div>
      <div>
        {factors.map(({ label, weight, value, tone }) => {
          const transparency = label === "Transparency";
          return (
            <details
              className="factor"
              data-tone={tone}
              key={label}
              open={transparency && seconds >= reportTiming.factorClick}
            >
              <summary>
                <strong>{label}</strong>
                <span className="meta">{weight}%</span>
                <meter
                  min={0}
                  max={100}
                  value={value}
                  aria-label={`${label} score`}
                />
                <strong className="factor-value">{value}</strong>
                <span className="chevron" aria-hidden />
                {transparency && (
                  <span className="factor-cursor">
                    <AnimatedCursor
                      legs={[
                        {
                          from: reportTiming.factorMove,
                          to: reportTiming.factorClick - 0.18,
                          path: [
                            { x: -180, y: 170 },
                            { x: -108, y: 140 },
                            { x: -14, y: 51 },
                            { x: 0, y: 0 },
                          ],
                          tilt: 12,
                        },
                      ]}
                      clicks={[reportTiming.factorClick]}
                      fadeOut={reportTiming.factorClick + 0.24}
                    />
                  </span>
                )}
              </summary>
              {transparency && (
                <div
                  className="factor-reveal"
                  style={{ gridTemplateRows: `${expand}fr`, opacity: expand }}
                >
                  <div>
                    <dl className="factor-detail">
                      <div>
                        <dt>What it measures</dt>
                        <dd>
                          How clearly the page identifies its evidence and
                          methods.
                        </dd>
                      </div>
                      <div>
                        <dt>How we score it</dt>
                        <dd>
                          Clear attribution and access to methods improve the
                          example score.
                        </dd>
                      </div>
                      <div>
                        <dt>This page</dt>
                        <dd>
                          Methods are available, but a key comparison needs
                          checking.
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}
            </details>
          );
        })}
        <div className="score-legend">
          <code>
            0.40×52 + 0.25×72 + 0.15×35 + 0.10×55 + 0.10×80 = 57.6 → 58
          </code>
          <span>
            <b data-tone="green" className="tone-text">
              Green 70+
            </b>
            {" · "}
            <b data-tone="yellow" className="tone-text">
              Yellow 40–69
            </b>
            {" · "}
            <b data-tone="red" className="tone-text">
              Red under 40
            </b>
          </span>
        </div>
      </div>
    </>
  );
};
