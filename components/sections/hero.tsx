import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, Github, MapPin } from "lucide-react";
import { assets, brandName, candidate, credentials, hackathons, projects } from "@/content/portfolio";
import { CarStage } from "@/components/three/car-stage";
import { ExternalLink, ResumeLink } from "@/components/ui/primitives";

export function Hero() {
  const [firstName, ...surname] = candidate.name.split(" ");
  return (
    <section id="home" tabIndex={-1} className="hero">
      <div className="frame">
        <ExternalLink href="https://github.com/Anirudh-2512/anii-portfolio" className="button button-secondary hero-source">
          <Github size={16} aria-hidden="true" /> GitHub repository
        </ExternalLink>
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-kicker eyebrow"><span aria-hidden="true" /> {brandName} / ENGINEER IN MOTION</div>
            <h1>{firstName} <span className="hero-surname">{surname.join(" ")}<span>.</span></span></h1>
            <p className="hero-role">{candidate.headline}</p>
            <p className="hero-summary">{candidate.summary}</p>
            <div className="hero-meta">
              <span className="hero-location"><MapPin size={14} aria-hidden="true" /> {candidate.location}</span>
              <span className="availability"><i /> {candidate.availability}</span>
            </div>
            <div className="hero-buttons">
              <a className="button button-primary" href="#projects">View projects <ArrowRight size={18} aria-hidden="true" /></a>
              <ResumeLink className="button button-secondary" />
            </div>
            <div className="hero-socials">
              <a href="#contact">Contact <ArrowUpRight size={14} aria-hidden="true" /></a>
              <ExternalLink href={candidate.github}><Github size={15} aria-hidden="true" /> GitHub <ArrowUpRight size={14} aria-hidden="true" /></ExternalLink>
            </div>
          </div>
          <CarStage poster={<picture><source media="(max-width: 767px)" srcSet={assets.mobilePoster} /><Image src={assets.poster} width={1200} height={850} alt={`Original ${brandName} number 27 open-wheel race car in graphite, red, and white, seen from the front three-quarter angle.`} loading="eager" fetchPriority="high" /></picture>} />
        </div>
        <div className="hero-bar">
          <dl className="hero-stats">
            {[["Projects", projects.length], ["Credentials", credentials.length], ["Hackathons", hackathons.length]].map(([label, number]) => (
              <div key={label}><dt>{label}</dt><dd>{String(number).padStart(2, "0")}</dd></div>
            ))}
          </dl>
          <a className="scroll-link eyebrow" href="#projects">SELECTED WORK <span><ArrowDown size={16} aria-hidden="true" /></span></a>
        </div>
      </div>
    </section>
  );
}
