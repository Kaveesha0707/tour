"use client";

import { type FormEvent, useState } from "react";

type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string; invalid?: Record<string, string> };

/**
 * The live site's "Leave A Reply" contact form (Contact Form 7, form 800). The visitor's message is sent
 * straight from the browser to WordPress, which emails it to us exactly like the live form does.
 */
export default function ContactForm({ endpoint }: { endpoint: string }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("_wpcf7", "800");
    data.set("_wpcf7_unit_tag", "wpcf7-f800-p46-o1");
    data.set("_wpcf7_container_post", "46");
    data.set("_wpcf7_locale", "en_US");
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(endpoint, { method: "POST", body: data });
      const json: { status?: string; message?: string; invalid_fields?: { field: string; message: string }[] } = await res.json();
      if (json.status === "mail_sent") {
        form.reset();
        setStatus({ kind: "sent", message: json.message ?? "Thank you for your message. It has been sent." });
      } else {
        const invalid = Object.fromEntries((json.invalid_fields ?? []).map((f) => [f.field, f.message]));
        setStatus({ kind: "error", message: json.message ?? "Something went wrong. Please try again.", invalid });
      }
    } catch {
      setStatus({ kind: "error", message: "Could not send your message. Please try again, or chat with us on WhatsApp." });
    }
  }

  const field =
    "w-full rounded-[5px] border border-[#e6e6e6] bg-white px-[15px] py-[17px] text-base leading-6 text-[#444] outline-none placeholder:text-[#999] focus:border-teal";
  const err = (name: string) =>
    status.invalid?.[name] && <span className="mt-1 block text-sm text-coral">{status.invalid[name]}</span>;

  return (
    <form onSubmit={submit} aria-label="Contact form" className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Name</span>
          <input name="your-name" type="text" required maxLength={400} placeholder="Name *" autoComplete="name" className={field} />
          {err("your-name")}
        </label>
        <label className="block">
          <span className="sr-only">Email</span>
          <input name="your-email" type="email" required maxLength={400} placeholder="Email *" autoComplete="email" className={field} />
          {err("your-email")}
        </label>
      </div>
      <label className="block">
        <span className="sr-only">Subject</span>
        <input name="your-subject" type="text" maxLength={400} placeholder="Subject" className={field} />
        {err("your-subject")}
      </label>
      <label className="block">
        <span className="sr-only">Message</span>
        <textarea name="your-message" rows={4} maxLength={2000} placeholder="Comment" className={`${field} h-[120px]`} />
        {err("your-message")}
      </label>
      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="rounded-[5px] border border-coral bg-coral px-[31px] py-[17px] text-base font-semibold leading-6 text-white transition-colors hover:border-ink hover:bg-ink disabled:opacity-60"
      >
        {status.kind === "sending" ? "Sending…" : "Submit"}
      </button>
      {status.message && (
        <p
          role="status"
          className={`rounded-[5px] border px-4 py-3 text-sm ${status.kind === "sent" ? "border-teal bg-mint text-teal-dark" : "border-coral/40 bg-coral/5 text-coral"}`}
        >
          {status.message}
        </p>
      )}
    </form>
  );
}
