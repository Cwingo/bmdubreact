import { Link } from "react-router-dom";
import { PageHeading } from "../components/UI";
const disciplines = [
  [
    "Powertrain & tuning",
    "Dyno tuning, diagnostics and engine support.",
    "Ask about supported ECUs, fuel requirements and how the shop logs a baseline before tuning.",
  ],
  [
    "Chassis & suspension",
    "Alignment, brakes and suspension setup.",
    "Bring your wheel and tire sizes, ride height and the kind of driving you want to set the car up for.",
  ],
  [
    "Paint & detailing",
    "Paint correction, wraps and protection.",
    "Ask to see cured finishes in daylight and discuss which panels or trim will be removed.",
  ],
];
export default function ShopsPage() {
  return (
    <div className="wrapper interior">
      <PageHeading kicker="Workshop guide" title="Find your shop.">
        Start with the work your BMW needs. The directory is open for
        suggestions, and there are no confirmed listings yet.
      </PageHeading>
      <div className="guide-list">
        {disciplines.map(([title, sub, body]) => (
          <article key={title}>
            <div>
              <p className="eyebrow">{sub}</p>
              <h2>{title}</h2>
            </div>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <div className="callout">
        <div>
          <h2>Know a good BMW shop?</h2>
          <p>Send its name, location, specialty and a public link.</p>
        </div>
        <Link className="button primary" to="/about">
          Suggest a shop
        </Link>
      </div>
    </div>
  );
}
