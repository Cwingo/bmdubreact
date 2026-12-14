import { useState } from "react";
import { createPart, updateEntry } from "../lib/api";
import { rememberKey, ownerKey } from "../lib/ownership";
import useSubmissionFields from "../lib/useSubmissionFields";

const minimumLengths = { name: 2, brand: 2, category: 2 };

export default function PartEditor({ part, onDone, onCancel }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const { formId, textInputProps, errorText, validateText, showServerErrors } =
    useSubmissionFields(minimumLengths);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const input = Object.fromEntries(new FormData(form));
    const payload = Object.fromEntries(
      Object.entries(input).map(([k, v]) => [
        k,
        k === "price" ? Number(v) : v.trim(),
      ]),
    );
    setError("");
    if (!validateText(form, payload)) return;
    setBusy(true);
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
      if (err.status === 409 && err.code === "DUPLICATE_PART") {
        setError(
          "This exact part is already in the catalog. Review your details or cancel to return to the catalog.",
        );
      } else if (err.validationErrors?.length) {
        setError(showServerErrors(form, err.validationErrors));
      } else {
        setError(
          err.status === 429
            ? err.message
            : "The registry did not confirm the change. Your draft is still here.",
        );
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="panel fields part-editor"
      onSubmit={submit}
      onChange={() => setError("")}
    >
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
          <span id={`${formId}-name-label`}>Part name</span>
          <input
            autoFocus
            {...textInputProps("name")}
            defaultValue={part?.name}
            maxLength="100"
          />
          {errorText("name")}
        </label>
        <label>
          <span id={`${formId}-brand-label`}>Brand</span>
          <input
            {...textInputProps("brand")}
            defaultValue={part?.brand}
            maxLength="100"
          />
          {errorText("brand")}
        </label>
      </div>
      <div className="field-pair">
        <label>
          <span id={`${formId}-category-label`}>Category</span>
          <input
            {...textInputProps("category")}
            defaultValue={part?.category}
            maxLength="50"
            placeholder="Suspension"
          />
          {errorText("category")}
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
