import { ArrowUpRight, Github, Linkedin, Mail, Phone } from "lucide-react";
import { assets, candidate } from "@/content/portfolio";
import { ExternalLink, ResumeLink, SectionHeader } from "@/components/ui/primitives";
import { ContactForm } from "./contact-form";

export function Contact() {
  return (
    <section className="section contact-section" id="contact" tabIndex={-1}>
      <div className="frame">
        <SectionHeader number="05" label="Finish line" title="Let’s talk" intro="I’m open to internship and graduate or full-time opportunities, including roles that require relocation." />
        <div className="contact-grid">
          <div className="contact-direct">
            <a href={`mailto:${candidate.email}`}><Mail size={19} aria-hidden="true" />{candidate.email}<ArrowUpRight size={16} aria-hidden="true" /></a>
            <a href={`tel:${candidate.phoneHref}`}><Phone size={19} aria-hidden="true" />{candidate.phone}<ArrowUpRight size={16} aria-hidden="true" /></a>
            <ExternalLink href={candidate.linkedin}><Linkedin size={19} aria-hidden="true" />LinkedIn<ArrowUpRight size={16} aria-hidden="true" /></ExternalLink>
            <ExternalLink href={candidate.github}><Github size={19} aria-hidden="true" />GitHub<ArrowUpRight size={16} aria-hidden="true" /></ExternalLink>
            <ResumeLink className="button button-secondary contact-resume" />
            {assets.cv && <a className="button button-secondary contact-resume" href={assets.cv} download>Download CV <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
