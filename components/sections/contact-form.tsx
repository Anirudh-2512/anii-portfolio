"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { candidate } from "@/content/portfolio";

export function ContactForm() {
  const [status, setStatus] = useState("");
  return (
    <form className="contact-form" action={`mailto:${candidate.email}`} method="post" encType="text/plain" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const name = String(form.get("name") ?? "").trim();
      const email = String(form.get("email") ?? "").trim();
      const message = String(form.get("message") ?? "").trim();
      if (!name || !message) {
        setStatus("Enter your name and a message.");
        return;
      }
      const subject = encodeURIComponent("Portfolio inquiry from " + name.replace(/[\r\n]/g, " "));
      const body = encodeURIComponent(`Hi ${candidate.name.split(" ")[0]},\r\n\r\n${message}\r\n\r\n${name}\r\n${email}`);
      setStatus("Email draft requested. Review and send it from your email app.");
      window.open(`mailto:${candidate.email}?subject=${subject}&body=${body}`, "_blank", "noopener,noreferrer");
    }}>
      <div className="form-row">
        <label>Your name <input required name="name" autoComplete="name" maxLength={100} placeholder="Name" /></label>
        <label>Your email <input required name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" /></label>
      </div>
      <label>Message <textarea required name="message" rows={4} maxLength={1000} placeholder="Tell me about the opportunity." /></label>
      <div className="form-actions">
        <button className="button button-primary" type="submit">Open email draft <ArrowUpRight size={17} aria-hidden="true" /></button>
        <p>Opens in your email app.</p>
      </div>
      <p className="form-status" role="status">{status}</p>
    </form>
  );
}
