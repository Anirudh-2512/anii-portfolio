import Link from "next/link";
import { ArrowUp, Github } from "lucide-react";
import { BrandLink } from "./site-header";
import { ExternalLink } from "@/components/ui/primitives";
import { candidate } from "@/content/portfolio";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="frame footer-inner">
        <div>
          <BrandLink />
          <p>Original motorsport-inspired design. Unaffiliated with Formula 1 or its teams.</p>
          <ExternalLink href="https://github.com/Anirudh-2512/anii-portfolio" className="footer-source">
            <Github size={15} aria-hidden="true" /> Portfolio source on GitHub
          </ExternalLink>
        </div>
        <span className="footer-name">{candidate.name} <i /> {candidate.educationYears}</span>
        <Link href="/#home" className="back-top">Back to top <ArrowUp size={16} aria-hidden="true" /></Link>
      </div>
    </footer>
  );
}
