import { useLayoutEffect, useRef, useState } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, reportTiming } from "../motion";
import demo from "../scienceDirectDemo.json";
import { BrandIcon } from "./Brand";
import { ScoreBreakdown } from "./ScoreBreakdown";
import { TrafficLight } from "./TrafficLight";

type Source = { title: string; url: string };

const SourceGroup = ({
  label,
  sources,
}: {
  label: string;
  sources: Source[];
}) => (
  <section className="source-group">
    <h5>{label}</h5>
    <ul>
      {sources.map(({ title, url }) => (
        <li key={url}>
          <a href={url}>{title}</a>
          <span className="source-domain">
            {new URL(url).hostname.replace(/^www\./, "")}
          </span>
        </li>
      ))}
    </ul>
  </section>
);

export const ReportPage = ({ opacity }: { opacity: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const claimSection = useRef<HTMLElement>(null);
  const scoreSection = useRef<HTMLElement>(null);
  const [offsets, setOffsets] = useState({ claim: 0, score: 0 });

  useLayoutEffect(() => {
    if (claimSection.current && scoreSection.current) {
      setOffsets({
        claim: claimSection.current.offsetTop,
        score: scoreSection.current.offsetTop,
      });
    }
  }, []);

  const scroll = interpolate(
    frame / fps,
    [
      reportTiming.claimScroll,
      reportTiming.claimSettles,
      reportTiming.scoreScroll,
      reportTiming.scoreSettles,
    ],
    [0, offsets.claim, offsets.claim, offsets.score],
    ease,
  );
  const claim = demo.claims[0];

  return (
    <div className="report-viewport" style={{ opacity }}>
      <div className="report-surface" style={{ translate: `0 ${-scroll}px` }}>
        <header className="site-header">
          <div className="shell masthead">
            <a className="brand" href={demo.review.reportUrl}>
              <BrandIcon size={23} sourceSize={32} /> BAware
            </a>
            <nav aria-label="Report sections">
              <a href="#claims">Claims</a>
              <a href="#score">Score</a>
              <a href="#sources">Sources</a>
              <a href="#readers">Readers</a>
              <a href="#tools">Tools</a>
            </nav>
            <button type="button" className="action outline" id="export-report">
              Export PDF
            </button>
          </div>
        </header>
        <main className="shell">
          <section
            className="hero report-section"
            aria-labelledby="example-title"
          >
            <div className="hero-score">
              <TrafficLight layout="report" />
              <p>
                <strong>{demo.popup.score}</strong>{" "}
                <span>/ 100 trustworthiness</span>
              </p>
            </div>
            <div className="hero-copy">
              <p className="meta">
                sciencedirect.com · Demo report · values are illustrative
              </p>
              <h1 id="example-title">{demo.popup.headline}</h1>
              <p>
                <strong>{demo.title}</strong>
              </p>
              <p>{demo.review.reason}</p>
            </div>
            <div className="hero-action">
              <span className="action primary">
                <span className="search-icon" aria-hidden /> Check for yourself
              </span>
            </div>
          </section>
          {/* The route's hero is illustrative. Its detail view uses the prepared claim. */}
          <section
            className="report-section recorded-report"
            id="claims"
            aria-labelledby="claims-heading"
            ref={claimSection}
          >
            <div className="section-intro">
              <span className="section-number">01</span>
              <h2 id="claims-heading">What the page claims</h2>
              <p className="meta section-disclosure">
                Demo report · values are illustrative
              </p>
            </div>
            <section className="claim" data-tone={demo.review.tone}>
              <div className="claim-heading">
                <h3 className="section-label">Reviewed claim</h3>
                <span className="rating">{demo.review.label}</span>
              </div>
              <blockquote>{claim.quote}</blockquote>
              <h4 className="claim-subheading">Why this rating</h4>
              <p className="explanation">{claim.explanation}</p>
              <h4 className="claim-subheading" id="sources">
                Evidence and references
              </h4>
              <div className="source-groups">
                <SourceGroup
                  label="Supporting references"
                  sources={claim.supporting}
                />
                <SourceGroup
                  label="Opposing references"
                  sources={claim.contradicting}
                />
              </div>
            </section>
          </section>
          <section
            className="report-section"
            id="score"
            aria-labelledby="score-heading"
            ref={scoreSection}
          >
            <ScoreBreakdown />
          </section>
        </main>
      </div>
    </div>
  );
};
