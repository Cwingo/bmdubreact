import { useState } from "react";
import { Link } from "react-router-dom";
import { features, archivedBuilds, archivedParts } from "../lib/garage";
import { fetchStats } from "../lib/api";
import useResource from "../lib/useResource";
import { Icon } from "../components/UI";
import BuildCard from "../components/BuildCard";
import BuildModal from "../components/BuildModal";

function LiveStats() {
  const r = useResource(fetchStats);
  const stats = r.data;
  const live = r.status === "ready";
  const power = archivedBuilds.map((b) => b.whp).filter((v) => v > 0);
  const metrics = live
    ? [
        [stats.totalBuilds, "Registered builds"],
        [stats.publishedThisWeek, "Added in 7 days"],
        [
          stats.averageTopTenWhp === null ? "No data" : stats.averageTopTenWhp,
          "Top 10 avg. WHP",
        ],
      ]
    : [
        [archivedBuilds.length, "Archived builds"],
        [archivedParts.length, "Archived parts"],
        [Math.max(...power), "Peak archive WHP"],
      ];
  return (
    <section className="stats-strip" aria-labelledby="stats-heading">
      <div className="wrapper stats-inner">
        <div className="stats-intro">
          <span className="micro">
            {live ? "Live registry" : "Original archive"}
          </span>
          <h2 id="stats-heading">By the numbers</h2>
          {!live && (
            <div className="stats-status" role="status">
              {r.status === "loading"
                ? "Connecting to live totals…"
                : "Live totals unavailable."}
              {r.status === "error" && <button onClick={r.retry}>Retry</button>}
            </div>
          )}
        </div>
        <dl className="metric-list">
          {metrics.map(([v, k]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
export default function HomePage() {
  const [selected, setSelected] = useState(null);
  const [spot, setSpot] = useState(0);
  const b = features[spot];
  return (
    <>
      <section className="home-hero">
        <div className="wrapper hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <b />
              Independent BMW registry
            </p>
            <h1>
              Built to be
              <br />
              <em>driven.</em>
            </h1>
            <p className="hero-lede">
              Inside the BMW community garage. Explore the parts, power figures
              and people behind each build.
            </p>
            <div className="action-row">
              <Link className="button primary" to="/explore">
                <Icon name="book" size={18} />
                Explore builds
              </Link>
              <Link className="button outline" to="/submit">
                <Icon name="plus" size={18} />
                Submit a build
              </Link>
            </div>
          </div>
          <figure className={"spotlight spotlight-" + spot}>
            <img
              src={b.image}
              alt={b.chassis + " " + b.title + " featured build"}
              fetchPriority="high"
            />
            <span className="photo-label">
              <span /> Garage spotlight
            </span>
            <figcaption>
              <div>
                <span className="photo-code">
                  {b.chassis} / {b.engine}
                </span>
                <button className="spot-title" onClick={() => setSelected(b)}>
                  {b.title}
                </button>
                <p>
                  {b.whp} WHP <i /> {b.tune}
                </p>
              </div>
              <div className="spot-controls">
                <button
                  aria-label="Previous spotlight build"
                  onClick={() =>
                    setSpot((spot + features.length - 1) % features.length)
                  }
                >
                  <Icon name="left" size={17} />
                </button>
                <span
                  aria-label={"Build " + (spot + 1) + " of " + features.length}
                >
                  {String(spot + 1).padStart(2, "0")}
                  <i>/</i>03
                </span>
                <button
                  aria-label="Next spotlight build"
                  onClick={() => setSpot((spot + 1) % features.length)}
                >
                  <Icon name="right" size={17} />
                </button>
              </div>
            </figcaption>
          </figure>
        </div>
      </section>
      <LiveStats />
      <section className="wrapper featured">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <b />
              From the garage
            </p>
            <h2>
              Featured builds<span>.</span>
            </h2>
          </div>
          <Link className="underlink" to="/explore">
            View registry
          </Link>
        </div>
        <div className="card-grid">
          {[features[1], features[0], features[2]].map((b) => (
            <BuildCard key={b.id} build={b} onClick={() => setSelected(b)} />
          ))}
        </div>
      </section>
      {selected && (
        <BuildModal build={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
