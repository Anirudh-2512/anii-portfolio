import { ArrowUpRight, Award, Flag } from "lucide-react";
import { credentials, hackathons } from "@/content/portfolio";
import { ExternalLink, SectionHeader } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";

export function Credentials() {
  return (
    <section className="section" id="certifications" tabIndex={-1}>
      <div className="frame">
        <SectionHeader number="04" label="Trophy cabinet" title="Credentials & events" />
        <Reveal>
          <ul className="credential-grid" aria-label="Credentials">
            {credentials.map((credential) => (
              <li key={credential.title} className="credential">
                <div className="credential-icon"><Award size={17} aria-hidden="true" /></div>
                <div>
                  <p className="eyebrow">{credential.issuer}</p>
                  <h3>{credential.title}</h3>
                  {"detail" in credential && <p className="credential-detail">{credential.detail}</p>}
                </div>
                {credential.url && (credential.url.startsWith("/") ? (
                  <a href={credential.url} className="credential-link" aria-label={`View ${credential.title}`}>View <ArrowUpRight size={14} aria-hidden="true" /></a>
                ) : (
                  <ExternalLink href={credential.url} className="credential-link" label={`Verify ${credential.title} from ${credential.issuer}`}>Verify <ArrowUpRight size={14} aria-hidden="true" /></ExternalLink>
                ))}
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="events">
          <h3><Flag size={19} aria-hidden="true" /> Hackathon participation</h3>
          <ul className="event-list" aria-label="Hackathons">
            {hackathons.map((hackathon) => <li key={hackathon.title}><strong>{hackathon.title}</strong><span>{hackathon.venue}</span><span className="eyebrow event-role">{hackathon.role}</span></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
