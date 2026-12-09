import { useId, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { createBuild, updateEntry } from "../lib/api";
import { rememberKey, ownerKey } from "../lib/ownership";
import { buildTextIssue } from "../lib/build-quality";

const minimumLengths = { car: 2, instagram: 2, mods: 5 };
const textFields = Object.keys(minimumLengths);

function fieldIssue(name, value) {
  const text = value.trim();
  if (text.length < minimumLengths[name]) {
    return `Enter at least ${minimumLengths[name]} characters.`;
  }
  return buildTextIssue(name, text);
}

export default function SubmitBuildForm({ build, onDone, onCancel } = {}) {
  const [status, setStatus] = useState("idle"),
    [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const formId = useId();
  const invalidControl = useRef(null);
  useLayoutEffect(() => {
    // Let assistive technology read the new error description when focus moves.
    invalidControl.current?.focus();
    invalidControl.current = null;
  }, [fieldErrors]);

  function textInputProps(name) {
    return {
      name,
      required: true,
      minLength: minimumLengths[name],
      "aria-labelledby": `${formId}-${name}-label`,
      "aria-invalid": fieldErrors[name] ? true : undefined,
      "aria-describedby": fieldErrors[name]
        ? `${formId}-${name}-error`
        : undefined,
      onChange(event) {
        if (!fieldErrors[name]) return;
        const issue = fieldIssue(name, event.target.value);
        setFieldErrors((current) => ({ ...current, [name]: issue }));
      },
    };
  }
  function errorText(name) {
    return (
      fieldErrors[name] && (
        <small className="field-error" id={`${formId}-${name}-error`}>
          {fieldErrors[name]}
        </small>
      )
    );
  }
  function showIssues(form, issues) {
    const first = textFields.find((field) => issues[field]);
    invalidControl.current = first ? form.elements.namedItem(first) : null;
    setFieldErrors(issues);
    return Boolean(first);
  }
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
    const issues = Object.fromEntries(
      textFields.map((field) => [field, fieldIssue(field, payload[field])]),
    );
    if (showIssues(form, issues)) {
      setStatus("idle");
      setMessage("");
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
      const errors = (err.validationErrors || []).filter(
        (item) => item.message,
      );
      const fieldMessages = {};
      const otherMessages = [];
      for (const { field, message } of errors) {
        if (textFields.includes(field)) fieldMessages[field] = message;
        else otherMessages.push(message);
      }
      showIssues(form, fieldMessages);
      if (errors.length) {
        setMessage(otherMessages.join(" "));
      } else {
        setMessage(
          err.status === 429
            ? err.message
            : "The registry did not confirm your submission. Your draft is still here. Check the build registry before retrying.",
        );
      }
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
          <span id={`${formId}-car-label`}>Car / model *</span>
          <input
            defaultValue={build?.title}
            {...textInputProps("car")}
            maxLength="100"
            placeholder="G30 BMW 540i"
          />
          {errorText("car")}
        </label>
        <label>
          <span id={`${formId}-instagram-label`}>Owner handle *</span>
          <input
            defaultValue={build?.user}
            {...textInputProps("instagram")}
            maxLength="50"
            placeholder="@yourhandle"
          />
          {errorText("instagram")}
        </label>
      </div>
      <label>
        <span id={`${formId}-mods-label`}>Modifications *</span>
        <textarea
          defaultValue={build?.meta}
          {...textInputProps("mods")}
          rows="4"
          maxLength="500"
          placeholder="List your engine, hardware, fuel and tune."
        />
        {errorText("mods")}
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
