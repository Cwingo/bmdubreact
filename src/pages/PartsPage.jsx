import { useState } from "react";
import { fetchParts, deleteEntry } from "../lib/api";
import { archivedParts } from "../lib/garage";
import useResource from "../lib/useResource";
import PartCard from "../components/PartCard";
import { PageHeading, ResourceNote, Icon } from "../components/UI";
import { ownerKey, forgetKey } from "../lib/ownership";
import PartEditor from "../components/PartEditor";
export default function PartsPage() {
  const r = useResource(fetchParts),
    list = r.data ?? archivedParts;
  const [query, setQuery] = useState(""),
    [cat, setCat] = useState("All categories");
  const [editing, setEditing] = useState(null),
    [notice, setNotice] = useState(""),
    [removing, setRemoving] = useState(null);
  async function remove(p) {
    if (
      !window.confirm(
        "Delete your catalog entry for " + p.name + "? This cannot be undone.",
      )
    )
      return;
    setRemoving(p._id);
    setNotice("");
    try {
      await deleteEntry("parts", p._id, ownerKey("parts", p._id));
      forgetKey("parts", p._id);
      setNotice("Your catalog entry was deleted.");
      r.retry();
    } catch {
      setNotice(
        "The registry did not confirm deletion. Refresh the catalog before trying again.",
      );
    } finally {
      setRemoving(null);
    }
  }
  function openEditor(p) {
    setEditing(p);
    setNotice("");
  }
  const parts = list.filter(
    (p) =>
      (cat === "All categories" || p.category === cat) &&
      [p.name, p.brand]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="wrapper interior">
      <PageHeading kicker="Workshop reference" title="Parts catalog.">
        Explore components by brand and category. Prices come from catalog
        entries and may have changed since they were recorded.
      </PageHeading>
      <ResourceNote resource={r} />
      {!editing && (
        <button
          className="button primary add-entry"
          onClick={() => openEditor({})}
        >
          <Icon name="plus" size={17} />
          Add a part
        </button>
      )}
      {editing && (
        <PartEditor
          key={editing._id || "new"}
          part={editing._id ? editing : null}
          onCancel={() => setEditing(null)}
          onDone={(msg) => {
            setEditing(null);
            setNotice(msg);
            r.retry();
          }}
        />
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
            aria-label="Search parts"
            type="search"
            placeholder="Search parts or brands"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Category
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            {["All categories", ...new Set(list.map((p) => p.category))].map(
              (c) => (
                <option key={c}>{c}</option>
              ),
            )}
          </select>
        </label>
      </div>
      <p className="result-count" aria-live="polite">
        {parts.length} {parts.length === 1 ? "part" : "parts"}
      </p>
      <div className="card-grid parts-grid">
        {parts.map((p) => (
          <div className="part-slot" key={p._id}>
            <PartCard part={p} />
            {r.status === "ready" && ownerKey("parts", p._id) && (
              <div className="owner-actions">
                <button
                  className="text-button"
                  onClick={() => {
                    openEditor(p);
                    window.scrollTo(0, 0);
                  }}
                >
                  Edit your part
                </button>
                <button
                  className="text-button"
                  disabled={removing === p._id}
                  onClick={() => remove(p)}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {!parts.length && (
        <div className="empty">
          <h2>{list.length ? "No matching parts" : "No parts listed yet"}</h2>
          {!!list.length && (
            <button
              className="button outline"
              onClick={() => {
                setQuery("");
                setCat("All categories");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
