import { useState } from "react";
import { Link } from "react-router-dom";
import { createBuild, updateEntry } from "../lib/api";
import { rememberKey, ownerKey } from "../lib/ownership";

export default function SubmitBuildForm({ build, onDone, onCancel } = {}) {
  const [status, setStatus] = useState("idle"),
    [message, setMessage] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget,
      raw = Object.fromEntries(new FormData(form));
    const payload = {
      car: raw.car.trim(),
      instagram: raw.instagram.trim(),
      mods: raw.mods.trim(),
      image: raw.image.trim(),
    };
    if (raw.whp !== "") payload.whp = Number(raw.whp);
    if (raw.sixty130 !== "") payload.sixty130 = Number(raw.sixty130);
    if (
      payload.car.length < 2 ||
      payload.instagram.length < 2 ||
      payload.mods.length < 5
    ) {
      setStatus("error");
      setMessage(
        "Please include a model, an owner handle and at least five characters of build notes.",
      );
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      if (build) {
        await updateEntry("builds", build.id, ownerKey("builds", build.id), {
          ...payload,
          tags: build.tags || [],
          chips: build.chips || [],
        });
        onDone();
        return;
      }
      const result = await createBuild(payload);
      rememberKey("builds", result.item.id, result.editToken);
      form.reset();
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      const validation = err.validationErrors
        ?.map((e) => e.message)
        .filter(Boolean)
        .join(" ");
      setMessage(
        validation ||
          (err.status === 429
            ? err.message
            : "The registry did not confirm your submission. Your draft is still here. Check the build registry before retrying."),
      );
    }
  }
  return (
    <form className="panel fields submission" onSubmit={submit}>
      <p className="eyebrow">
        <b />
        Build sheet
      </p>
      <h2>{build ? "Edit your build" : "Your setup"}</h2>
      <p>
        Required fields are marked with an asterisk. Your handle and build
        details will be public. Editing access is saved in this browser.
      </p>
      <div className="field-pair">
        <label>
          Car / model *
          <input
            defaultValue={build?.title}
            name="car"
            required
            minLength="2"
            maxLength="100"
            placeholder="G30 BMW 540i"
          />
        </label>
        <label>
          Owner handle *
          <input
            defaultValue={build?.user}
            name="instagram"
            required
            minLength="2"
            maxLength="50"
            placeholder="@yourhandle"
          />
        </label>
      </div>
      <label>
        Modifications *
        <textarea
          defaultValue={build?.meta}
          name="mods"
          rows="4"
          required
          minLength="5"
          maxLength="500"
          placeholder="List your engine, hardware, fuel and tune."
        />
      </label>
      <label>
        Photo URL
        <input
          type="url"
          name="image"
          defaultValue={build?.originalImage || build?.image}
          maxLength="2048"
          pattern="https://.+"
          placeholder="https://example.com/build.jpg"
        />
        <small>Use a public HTTPS link to a photo you can share.</small>
      </label>
      <div className="field-pair">
        <label>
          Wheel horsepower
          <input
            type="number"
            name="whp"
            defaultValue={build?.whp || ""}
            max="10000"
            min="0.1"
            step="any"
            placeholder="whp"
          />
        </label>
        <label>
          60–130 mph time
          <input
            type="number"
            name="sixty130"
            defaultValue={build?.sixty130 || ""}
            max="3600"
            min="0.01"
            step="any"
            placeholder="seconds"
          />
        </label>
      </div>
      <div className="action-row">
        <button className="button primary" disabled={status === "sending"}>
          {status === "sending"
            ? "Saving…"
            : build
              ? "Save changes"
              : "Publish build"}
        </button>
        {build && (
          <button
            className="button outline"
            type="button"
            disabled={status === "sending"}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
      <div role="status" className="form-feedback">
        {status === "sent" ? (
          <>
            Your build was published.{" "}
            <Link to="/explore">Open the registry</Link>.
          </>
        ) : status === "error" ? (
          message
        ) : status === "sending" ? (
          "Waiting for the registry to confirm your build."
        ) : (
          ""
        )}
      </div>
    </form>
  );
}
