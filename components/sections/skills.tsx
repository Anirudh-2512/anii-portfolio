import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects, skills } from "@/content/portfolio";
import { SectionHeader } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";

const circuits = [
  { number: "01", x: 151, y: 68 },
  { number: "02", x: 315, y: 179 },
  { number: "03", x: 158, y: 259 },
];

export function Skills() {
  return (
    <section className="section skills-section" id="skills" tabIndex={-1}>
      <div className="frame">
        <SectionHeader number="03" label="Telemetry" title="Technical toolkit" intro="Languages, tools, and fundamentals, with links to projects that put them to work." />
        <Reveal>
          <div className="skills-grid">
            <div className="skill-rows">
              {skills.map((group) => (
                <div className="skill-row" key={group.name}>
                  <h3>{group.name}</h3>
                  <div>
                    <p>{group.items.join(" · ")}</p>
                    {group.evidence.length > 0 && <ul className="evidence-links" aria-label={`${group.name} project evidence`}>
                      {group.evidence.map((number) => {
                        const project = projects.find((item) => item.number === number)!;
                        return <li key={number}><Link href={`/projects/${project.slug}`} aria-label={`${project.number} ${project.title}`}>{project.number} <ArrowUpRight size={11} aria-hidden="true" /></Link></li>;
                      })}
                    </ul>}
                  </div>
                </div>
              ))}
            </div>
            <div className="track-panel">
              <div className="eyebrow track-heading"><span><i /> PROJECT CIRCUIT</span><span>01–03</span></div>
              <svg viewBox="0 0 395 320" role="img" aria-labelledby="track-title track-desc">
                <title id="track-title">Project circuit map</title>
                <desc id="track-desc">Three stops connect to the AI and graphics project, the full-stack legal AI project, and the SQL and data analytics project.</desc>
                <g className="track-guides"><path d="M16 162h363M204 20v274M30 38l332 242m-326-4L366 33" /><circle cx="204" cy="162" r="113" /><circle cx="204" cy="162" r="145" /></g>
                <path className="track-bed" d="M83 235c-28-22-45-48-30-75 14-25 56-23 68-52 10-25 13-43 36-42 33 1 51 52 80 52 19 0 35-23 55-20 25 4 42 46 25 73-14 23-50 31-81 33-27 1-47 5-59 27-13 24-23 42-44 41-16-1-32-22-50-37Z" />
                <path className="track-stroke" d="M83 235c-28-22-45-48-30-75 14-25 56-23 68-52 10-25 13-43 36-42 33 1 51 52 80 52 19 0 35-23 55-20 25 4 42 46 25 73-14 23-50 31-81 33-27 1-47 5-59 27-13 24-23 42-44 41-16-1-32-22-50-37Z" />
                <path className="track-accents" d="M121 108c10-25 13-43 36-42 23 1 39 22 53 37m81 0c24 7 42 45 25 69-11 17-39 26-65 30m-72 29c-13 24-23 42-44 41-13-1-25-14-36-24" />
                {circuits.map(({ number, x, y }) => <g key={number}><circle cx={x} cy={y} r="7" className="track-point" /><text x={x + 13} y={y - 11}>{number}</text></g>)}
              </svg>
              <ul className="track-legend">
                {projects.map((project) => <li key={project.slug}><Link href={`/projects/${project.slug}`}><span>{project.number}</span>{project.title}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>)}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
