import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { candidate, credentials, hackathons, projects, skills } from "@/content/portfolio";
import { PrintButton } from "@/components/ui/print-button";

export const metadata: Metadata = { title: "Résumé", description: `Printable résumé for ${candidate.name}, a final-year CSIT student at ITER.` };

export default function Resume() {
  return (
    <main className="frame resume-page" id="main-content" tabIndex={-1}>
      <div className="resume-toolbar"><Link href="/" className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Portfolio</Link><PrintButton /></div>
      <article className="resume-sheet">
        <header>
          <h1>{candidate.name}</h1>
          <p>{candidate.location} · <a href={`mailto:${candidate.email}`}>{candidate.email}</a> · <a href={`tel:${candidate.phoneHref}`}>{candidate.phone}</a></p>
          <p><a href={candidate.github}>{candidate.github.replace("https://", "")}</a> · <a href={candidate.linkedin}>{candidate.linkedin.replace("https://", "")}</a></p>
        </header>
        <section><h2>Profile</h2><p>{candidate.summary} {candidate.availability}. {candidate.relocation}.</p></section>
        <section><h2>Education</h2><h3>{candidate.degree}</h3><p>{candidate.institute}, {candidate.university}<br />{candidate.educationYears} · Expected {candidate.graduation}</p></section>
        <section><h2>Projects</h2>
          {projects.map((project) => <div key={project.slug}><h3><a href={project.repo}>{project.title}</a></h3><p>{project.summary}</p><p className="resume-stack">{project.stack.join(" · ")}</p></div>)}
        </section>
        <section><h2>Technical skills</h2><ul className="resume-skills">{skills.map((group) => <li key={group.name}><strong>{group.name}</strong> · {group.items.join(", ")}</li>)}</ul></section>
        <section><h2>Credentials</h2><ul className="resume-credentials">{credentials.map((credential) => <li key={credential.title}>{credential.issuer} · {credential.title}</li>)}</ul></section>
        <section><h2>Hackathon participation</h2><ul>{hackathons.map((event) => <li key={event.title}>{event.title} · {event.venue} · {event.role}</li>)}</ul></section>
      </article>
    </main>
  );
}
