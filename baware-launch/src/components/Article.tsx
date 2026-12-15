import { Interactive } from "remotion";
import demo from "../scienceDirectDemo.json";

// Publication metadata verified via PubMed 43041964 and the journal PDF.
export const Article = () => (
  <article className="source-article">
    <header className="source-masthead">
      <span>ScienceDirect</span>
      <span>Global Epidemiology</span>
    </header>
    <div className="source-body">
      <p className="source-meta">Volume 12 · December 2026 · Article 100296</p>
      <Interactive.H1
        name="ScienceDirect article title"
        style={{ fontSize: 46, lineHeight: 1.13, margin: "15px 0 23px" }}
      >
        Twelve-month all-cause mortality after initial{" "}
        <span className="source-term">COVID-19</span> vaccination with
        Pfizer-BioNTech or mRNA-1273 among adults living in Florida: Statewide
        cohort study
      </Interactive.H1>
      <p className="source-authors">
        Retsef Levi, Fahad Mansuri, Melissa M. Jordan, Joseph A. Ladapo
      </p>
      <p className="source-meta">
        https://doi.org/10.1016/j.gloepi.2026.100296
      </p>
      <h2>Abstract</h2>
      <p className="source-excerpt">
        <strong>Conclusions</strong> {demo.claims[0].quote}
      </p>
    </div>
  </article>
);
