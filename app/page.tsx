import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { About } from "@/components/sections/about";
import { Skills } from "@/components/sections/skills";
import { Credentials } from "@/components/sections/credentials";
import { Contact } from "@/components/sections/contact";
import { candidate } from "@/content/portfolio";

export default function Home() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: candidate.name,
    description: candidate.summary,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bhubaneswar",
      addressRegion: "Odisha",
      addressCountry: "IN",
    },
    affiliation: { "@type": "CollegeOrUniversity", name: candidate.university },
    sameAs: [candidate.github, candidate.linkedin],
  };

  return (
    <main id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Hero />
      <Projects />
      <About />
      <Skills />
      <Credentials />
      <Contact />
    </main>
  );
}
