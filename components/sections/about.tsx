import Image from "next/image";
import { ArrowDownRight, GraduationCap, MapPin } from "lucide-react";
import { assets, candidate } from "@/content/portfolio";
import { SectionHeader } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";

export function About() {
  const initials = candidate.name.split(" ").map((name) => name[0]).join("");
  return (
    <section className="section" id="about" tabIndex={-1}>
      <div className="frame">
        <SectionHeader number="02" label="Driver profile" title="About me" />
        <Reveal>
          <div className="profile-grid">
            <div className="profile-identity">
              {assets.portrait ? (
                <Image className="profile-portrait" src={assets.portrait} alt={candidate.name} width={413} height={531} />
              ) : (
                <div className="profile-monogram">
                  <span aria-hidden="true">{initials}<span>.</span></span>
                  <ArrowDownRight size={24} aria-hidden="true" />
                </div>
              )}
              <h3>{candidate.name}</h3>
              <p><MapPin size={15} aria-hidden="true" /> {candidate.location}</p>
            </div>
            <div className="profile-copy">
              <p className="profile-bio">{candidate.bio}</p>
              <div className="education">
                <div className="education-icon"><GraduationCap size={23} aria-hidden="true" /></div>
                <div>
                  <p className="eyebrow education-date">{candidate.educationYears} <span>·</span> Expected {candidate.graduation}</p>
                  <h3>{candidate.degree}</h3>
                  <p>{candidate.institute}<br />{candidate.university}</p>
                </div>
              </div>
              <p className="profile-availability"><i /> {candidate.availability}. {candidate.relocation}.</p>
            </div>
            <div className="profile-focus">
              <h3 className="eyebrow">Target roles</h3>
              <ul>{candidate.roles.map((role) => <li key={role}>{role}</li>)}</ul>
              <h3 className="eyebrow">Long-term interests</h3>
              <p>{candidate.interests.join(" · ")}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
