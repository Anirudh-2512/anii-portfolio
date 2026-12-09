import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { projects } from "@/content/portfolio";
import { ProjectDiagram } from "@/components/ui/project-diagram";
import { ExternalLink } from "@/components/ui/primitives";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const nextProject = projects[(index + 1) % projects.length];

  return (
    <main className="frame detail-page" id="main-content" tabIndex={-1}>
      <Link className="back-link" href="/#projects"><ArrowLeft size={17} aria-hidden="true" /> All projects</Link>
      <div className="detail-hero">
        <header>
          <p className="eyebrow detail-kicker"><span>{project.number}</span> {project.type}</p>
          <h1>{project.title}</h1>
          {project.diagram === "legal" && <p className="detail-subtitle">Legal AI Platform</p>}
          <p>{project.summary}</p>
          <div className="detail-links">
            <ExternalLink href={project.live} className="button button-primary">Live project <ArrowUpRight size={17} aria-hidden="true" /></ExternalLink>
            <ExternalLink href={project.repo} className="button button-secondary"><Github size={17} aria-hidden="true" /> Source code</ExternalLink>
          </div>
        </header>
        <ProjectDiagram variant={project.diagram} />
      </div>
      <ul className="tag-list detail-stack" aria-label="Technology stack">{project.stack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
      <div className="detail-grid">
        <section><h2>Problem</h2><p>{project.problem}</p></section>
        <section><h2>Approach</h2><p>{project.approach}</p></section>
        <section><h2>Workflow</h2><ol>{project.workflow.map((step) => <li key={step}>{step}</li>)}</ol></section>
        <section><h2>Implemented functionality</h2><ul>{project.functionality.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>
        <section className="detail-limitations"><h2>Scope & limitations</h2><p>{project.limitations}</p></section>
      </div>
      <Link href={`/projects/${nextProject.slug}`} className="detail-next"><span><small>Next case study</small>{nextProject.title}</span><ArrowRight aria-hidden="true" /></Link>
    </main>
  );
}
