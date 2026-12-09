import { useState } from "react";
import { createPart, updateEntry } from "../lib/api";
import { rememberKey, ownerKey } from "../lib/ownership";
export default function PartEditor({ part, onDone, onCancel }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const input = Object.fromEntries(new FormData(e.currentTarget));
    const payload = Object.fromEntries(
      Object.entries(input).map(([k, v]) => [
        k,
        k === "price" ? Number(v) : v.trim(),
      ]),
    );
    setBusy(true);
    setError("");
    try {
      const result = part
        ? await updateEntry(
            "parts",
            part._id,
            ownerKey("parts", part._id),
            payload,
          )
        : await createPart(payload);
      if (!part) rememberKey("parts", result.item._id, result.editToken);
      onDone(
        part
          ? "Your catalog entry was updated."
          : "Your catalog entry was added.",
      );
    } catch (err) {
      setError(
        err.validationErrors?.map((e) => e.message).join(" ") ||
          "The registry did not confirm the change. Your draft is still here.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="panel fields part-editor" onSubmit={submit}>
      <p className="eyebrow">
        <b />
        Catalog submission
      </p>
      <h2>{part ? "Edit your part" : "Add a part"}</h2>
      <p>
        Supply the part name, brand, category, a public image link and its
        reference price. Editing access is saved in this browser.
      </p>
      <div className="field-pair">
        <label>
          Part name
          <input
            autoFocus
            name="name"
            defaultValue={part?.name}
            required
            minLength="2"
            maxLength="100"
          />
        </label>
        <label>
          Brand
          <input
            name="brand"
            defaultValue={part?.brand}
            required
            minLength="2"
            maxLength="100"
          />
        </label>
      </div>
      <div className="field-pair">
        <label>
          Category
          <input
            name="category"
            defaultValue={part?.category}
            required
            minLength="2"
            maxLength="50"
            placeholder="Suspension"
          />
        </label>
        <label>
          Price in USD
          <input
            name="price"
            type="number"
            defaultValue={part?.price}
            min="0"
            max="10000000"
            step="0.01"
            required
          />
        </label>
      </div>
      <label>
        Photo URL
        <input
          name="image"
          type="url"
          pattern="https://.+"
          maxLength="2048"
          defaultValue={part?.originalImage || part?.image}
          required
          placeholder="https://example.com/photo.jpg"
        />
      </label>
      <div className="action-row">
        <button className="button primary" disabled={busy}>
          {busy ? "Saving…" : part ? "Save changes" : "Publish part"}
        </button>
        <button
          type="button"
          className="button outline"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
