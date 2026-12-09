import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { assets } from "@/content/portfolio";

export function ExternalLink({ href, children, className, label }: { href: string; children: ReactNode; className?: string; label?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>{children}</a>;
}

export function SectionHeader({ number, label, title, intro }: { number: string; label: string; title: string; intro?: string }) {
  return (
    <header className="section-heading">
      <div className="eyebrow section-index"><span>{number}</span>{label}</div>
      <div className="section-heading-main">
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
    </header>
  );
}

export function ResumeLink({ className }: { className: string }) {
  return assets.resume
    ? <a href={assets.resume} download className={className}>Download resume <ArrowUpRight size={17} aria-hidden="true" /></a>
    : <Link href="/resume" className={className}>View résumé <ArrowUpRight size={17} aria-hidden="true" /></Link>;
}
