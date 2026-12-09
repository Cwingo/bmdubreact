import { useState } from "react";
const endpoint = "https://formspree.io/f/mqayndwk";
export default function ContactForm() {
  const [state, setState] = useState("idle");
  async function submit(e) {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget,
      payload = Object.fromEntries(new FormData(form));
    setState("sending");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ ...payload, _subject: "BMDub Network inquiry" }),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }
  return (
    <form className="panel fields" onSubmit={submit}>
      <p className="eyebrow">
        <b />
        Get in touch
      </p>
      <h2>Contact</h2>
      <p>Send feedback or recommend a shop for the directory.</p>
      <label>
        Your name
        <input name="name" required maxLength="120" autoComplete="name" />
      </label>
      <label>
        Email
        <input
          type="email"
          name="email"
          required
          maxLength="254"
          autoComplete="email"
        />
      </label>
      <label>
        Message
        <textarea rows="4" required name="message" maxLength="4000" />
      </label>
      <button className="button primary" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      <p className="form-feedback" role="status">
        {state === "sent"
          ? "Your message was sent. Thank you."
          : state === "error"
            ? "Your message could not be sent. Your draft is still here."
            : ""}
      </p>
    </form>
  );
}
