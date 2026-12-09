import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchBuilds, deleteEntry } from "../lib/api";
import { archivedBuilds } from "../lib/garage";
import useResource from "../lib/useResource";
import { Icon, PageHeading, ResourceNote } from "../components/UI";
import BuildCard from "../components/BuildCard";
import BuildModal from "../components/BuildModal";

import SubmitBuildForm from "../components/SubmitBuildForm";
import { ownerKey, forgetKey } from "../lib/ownership";
export function filterBuilds(list, search, tag, sort) {
  const q = search.trim().toLowerCase();
  const num = (v, fallback = 0) => (Number(v) > 0 ? Number(v) : fallback);
  return list
    .filter(
      (b) =>
        (tag === "All" || b.tags?.includes(tag)) &&
        [b.title, b.user, b.meta, ...(b.tags || [])]
          .join(" ")
          .toLowerCase()
          .includes(q),
    )
    .sort((a, b) =>
      sort === "Power"
        ? num(b.whp) - num(a.whp)
        : sort === "Time"
          ? num(a.sixty130, Infinity) - num(b.sixty130, Infinity)
          : new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
    );
}
export default function ExplorePage() {
  const r = useResource(fetchBuilds);
  const list = r.data ?? archivedBuilds;
  const [search, setSearch] = useState(""),
    [tag, setTag] = useState("All"),
    [sort, setSort] = useState("Power"),
    [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(null);
  async function remove(build) {
    if (
      !window.confirm(
        "Delete your build sheet for " +
          build.title +
          "? This cannot be undone.",
      )
    )
      return;
    setBusy(build.id);
    setNotice("");
    try {
      await deleteEntry("builds", build.id, ownerKey("builds", build.id));
      forgetKey("builds", build.id);
      setNotice("Your build was deleted.");
      r.retry();
    } catch {
      setNotice(
        "The registry did not confirm deletion. Refresh the build list before trying again.",
      );
    } finally {
      setBusy(null);
    }
  }
  const allTags = [...new Set(list.flatMap((b) => b.tags || []))].sort();
  const visible = useMemo(
    () => filterBuilds(list, search, tag, sort),
    [list, search, tag, sort],
  );
  return (
    <div className="wrapper interior">
      <PageHeading kicker="Community garage" title="Build registry.">
        Search the garage by chassis, owner or modification. Open a build sheet
        for its setup and performance figures.
      </PageHeading>
      <ResourceNote resource={r} />
      {editing && (
        <div className="part-editor">
          <SubmitBuildForm
            key={editing.id}
            build={editing}
            onCancel={() => setEditing(null)}
            onDone={() => {
              setEditing(null);
              setNotice("Your build was updated.");
              r.retry();
            }}
          />
        </div>
      )}
      {notice && (
        <p className="resource-note" role="status">
          {notice}
        </p>
      )}
      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search builds"
            placeholder="Search builds or owners"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label>
          Tag
          <select value={tag} onChange={(e) => setTag(e.target.value)}>
            <option>All</option>
            {allTags.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="Newest">Newest first</option>
            <option value="Power">Highest WHP</option>
            <option value="Time">Quickest 60–130</option>
          </select>
        </label>
      </div>
      <p className="result-count" aria-live="polite">
        {visible.length} {visible.length === 1 ? "build" : "builds"}
        {r.status !== "ready" ? " in the archive" : ""}
      </p>
      <div className="card-grid">
        {visible.map((b) => (
          <div className="build-slot" key={b.id}>
            <BuildCard build={b} onClick={() => setSelected(b)} />
            {r.status === "ready" && ownerKey("builds", b.id) && (
              <div className="owner-actions">
                <button
                  className="text-button"
                  onClick={() => {
                    setEditing(b);
                    setNotice("");
                    window.scrollTo(0, 0);
                  }}
                >
                  Edit your build
                </button>
                <button
                  className="text-button"
                  disabled={busy === b.id}
                  onClick={() => remove(b)}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {!visible.length && (
        <div className="empty">
          <h2>{list.length ? "No matching builds" : "The garage is open"}</h2>
          <p>
            {list.length
              ? "Try another search or a different tag."
              : "Be the first to add a build sheet to the live registry."}
          </p>
          {list.length ? (
            <button
              className="button outline"
              onClick={() => {
                setSearch("");
                setTag("All");
              }}
            >
              Clear filters
            </button>
          ) : (
            <Link className="button primary" to="/submit">
              Submit your build
            </Link>
          )}
        </div>
      )}
      {selected && (
        <BuildModal build={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
