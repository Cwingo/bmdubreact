import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fetchParts, deleteEntry } from "../lib/api";
import { archivedParts } from "../lib/garage";
import useResource from "../lib/useResource";
import PartCard from "../components/PartCard";
import { PageHeading, ResourceNote, Icon } from "../components/UI";
import { ownerKey, forgetKey } from "../lib/ownership";
import PartEditor from "../components/PartEditor";

const categoryLabel = (value) =>
  String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");

export default function PartsPage() {
  const r = useResource(fetchParts),
    list = r.data ?? archivedParts;
  const [query, setQuery] = useState(""),
    [cat, setCat] = useState("");
  const [editing, setEditing] = useState(null),
    [notice, setNotice] = useState(""),
    [removing, setRemoving] = useState(null);
  const addButton = useRef(null);
  const editorTrigger = useRef(null);
  const returnFocus = useRef(false);
  const categories = new Map();
  for (const part of list) {
    const label = categoryLabel(part.category),
      key = label.toLowerCase();
    if (key && !categories.has(key)) categories.set(key, label);
  }
  const selectedKey = cat.toLowerCase();
  const missingCategory = Boolean(cat && !categories.has(selectedKey));
  const resetCategory = missingCategory && r.status === "ready";
  const activeCategory = resetCategory ? "" : selectedKey;
  // An archive shown during a refresh may not include a live-only category.
  if (missingCategory && !resetCategory) categories.set(selectedKey, cat);
  useEffect(() => {
    if (resetCategory) setCat("");
  }, [resetCategory]);
  useLayoutEffect(() => {
    if (!editing && returnFocus.current) {
      returnFocus.current = false;
      const trigger = editorTrigger.current;
      (trigger?.isConnected && !trigger.disabled
        ? trigger
        : addButton.current
      )?.focus();
      editorTrigger.current = null;
    }
  }, [editing]);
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
  function openEditor(p, trigger) {
    editorTrigger.current = trigger;
    setEditing(p);
    setNotice("");
  }
  function closeEditor(message) {
    returnFocus.current = true;
    if (message) {
      // Refreshing replaces the result cards. The add button stays mounted.
      editorTrigger.current = null;
      setNotice(message);
      r.retry();
    }
    setEditing(null);
  }
  const parts = list.filter(
    (p) =>
      (!activeCategory ||
        categoryLabel(p.category).toLowerCase() === activeCategory) &&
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
          ref={addButton}
          disabled={Boolean(removing)}
          onClick={(e) => openEditor({}, e.currentTarget)}
        >
          <Icon name="plus" size={17} />
          Add a part
        </button>
      )}
      {editing && (
        <PartEditor
          key={editing._id || "new"}
          part={editing._id ? editing : null}
          onCancel={() => closeEditor()}
          onDone={closeEditor}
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
          <select
            value={activeCategory}
            onChange={(e) => setCat(categories.get(e.target.value) || "")}
          >
            <option value="">All categories</option>
            {[...categories].map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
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
                  disabled={Boolean(editing || removing)}
                  onClick={(e) => openEditor(p, e.currentTarget)}
                >
                  Edit your part
                </button>
                <button
                  className="text-button"
                  disabled={Boolean(editing || removing)}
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
                setCat("");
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
