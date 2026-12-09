import { useState } from "react";
import { Link } from "react-router-dom";
import { fetchBuilds } from "../lib/api";
import { archivedBuilds } from "../lib/garage";
import useResource from "../lib/useResource";
import BuildModal from "../components/BuildModal";
import { PageHeading, ResourceNote } from "../components/UI";
export function rankedBuilds(builds, metric) {
  return builds
    .filter((b) => Number.isFinite(b[metric]) && b[metric] > 0)
    .sort((a, b) =>
      metric === "whp" ? b.whp - a.whp : a.sixty130 - b.sixty130,
    );
}
export default function LeaderboardPage() {
  const r = useResource(fetchBuilds);
  const [metric, setMetric] = useState("whp"),
    [selected, setSelected] = useState(null);
  const rows = rankedBuilds(r.data ?? archivedBuilds, metric);
  return (
    <div className="wrapper interior">
      <PageHeading kicker="Performance index" title="Leaderboard.">
        Compare reported wheel horsepower and 60–130 mph times across the
        garage. Only builds with a figure for the selected metric are ranked.
      </PageHeading>
      <ResourceNote resource={r} />
      <div className="segmented" aria-label="Ranking metric">
        {[
          ["whp", "Wheel horsepower"],
          ["sixty130", "60–130 mph"],
        ].map(([key, label]) => (
          <button
            key={key}
            aria-pressed={metric === key}
            onClick={() => setMetric(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {rows.length ? (
        <div className="table-scroll">
          <table className="ranking">
            <caption className="sr-only">
              {metric === "whp"
                ? "Wheel horsepower rankings"
                : "60–130 mph rankings"}
            </caption>
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Build / owner</th>
                <th scope="col">{metric === "whp" ? "Power" : "Time"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b, i) => (
                <tr key={b.id}>
                  <td>{String(i + 1).padStart(2, "0")}</td>
                  <td>
                    <button
                      className="rank-name"
                      onClick={() => setSelected(b)}
                    >
                      {b.title}
                    </button>
                    <small>{b.user}</small>
                  </td>
                  <td>
                    {b[metric]} <small>{metric === "whp" ? "WHP" : "s"}</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          <h2>No figures recorded yet</h2>
          <p>
            A build needs a{" "}
            {metric === "whp" ? "wheel horsepower figure" : "60–130 time"} to
            appear here.
          </p>
          <Link className="button primary" to="/submit">
            Add your build
          </Link>
        </div>
      )}
      {selected && (
        <BuildModal build={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
