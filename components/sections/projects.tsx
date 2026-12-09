import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/content/portfolio";
import { ProjectDiagram } from "@/components/ui/project-diagram";
import { SectionHeader } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";

export function Projects() {
  return (
    <section className="section projects-section" id="projects" tabIndex={-1}>
      <div className="frame">
        <SectionHeader number="01" label="Engineering garage" title="Selected work" intro="Three projects across applied AI, full-stack development, and data analytics." />
        <Reveal>
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.slug} id={`project-${project.number}`}>
                <ProjectDiagram variant={project.diagram} />
                <div className="project-card-body">
                  <p className="project-type eyebrow"><span>{project.number}</span> {project.type}</p>
                  <h3>{project.title}</h3>
                  <p className="project-summary">{project.summary}</p>
                  <ul className="tag-list" aria-label="Selected technologies">{project.stack.slice(0, 3).map((tech) => <li key={tech}>{tech}</li>)}</ul>
                  <Link href={`/projects/${project.slug}`} className="card-link" aria-label={`Case study for ${project.title}`}>Case study <ArrowUpRight size={18} aria-hidden="true" /></Link>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
