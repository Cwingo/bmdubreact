import { useId, useLayoutEffect, useRef, useState } from "react";
import { submissionTextIssue } from "./submission-quality";

export default function useSubmissionFields(minimumLengths) {
  const textFields = Object.keys(minimumLengths);

  function fieldIssue(name, value) {
    const text = value.trim();
    if (text.length < minimumLengths[name]) {
      return `Enter at least ${minimumLengths[name]} characters.`;
    }
    return submissionTextIssue(name, text);
  }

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
  function validateText(form, values) {
    const issues = Object.fromEntries(
      textFields.map((field) => [field, fieldIssue(field, values[field])]),
    );
    return !showIssues(form, issues);
  }

  function showServerErrors(form, errors) {
    const fieldMessages = {};
    const otherMessages = [];
    for (const { field, message } of errors) {
      if (!message) continue;
      if (textFields.includes(field)) fieldMessages[field] = message;
      else otherMessages.push(message);
    }
    showIssues(form, fieldMessages);
    return otherMessages.join(" ");
  }

  return { formId, textInputProps, errorText, validateText, showServerErrors };
}
