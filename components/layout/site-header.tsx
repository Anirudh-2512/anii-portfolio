"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusiness, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { brandName, navigation } from "@/content/portfolio";
import { MusicToggle } from "./music-toggle";
import { setPreference, usePreference } from "./preferences";

export function BrandLink() {
  return (
    <Link className="brand" href="/#home" aria-label={`${brandName} home`}>
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
      <span>{brandName}<span className="brand-dot" aria-hidden="true">.</span></span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const recruiter = usePreference("recruiter");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const menu = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const update = () => {
      const root = document.documentElement;
      const maximum = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--progress", String(maximum > 0 ? Math.min(window.scrollY / maximum, 1) : 0));
      const mark = header.current?.offsetHeight ?? 70;
      const section = navigation.flatMap(([, id]) => {
        const element = document.getElementById(id);
        return element ? [{ id, top: element.getBoundingClientRect().top }] : [];
      }).filter(({ top }) => top <= mark + 100).sort((a, b) => b.top - a.top)[0];
      setActive(section?.id ?? "home");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(update) : undefined;
    observer?.observe(document.body);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function toggleMenu() {
    setOpen(!open);
    if (!open) requestAnimationFrame(() => links.current?.querySelector("a")?.focus());
  }

  function followSection(id: string) {
    setOpen(false);
    setActive(id);
    requestAnimationFrame(() => {
      document.getElementById(id)?.focus({ preventScroll: true });
    });
  }

  return (
    <header className="site-header" ref={header} onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menu.current?.focus();
      }
    }}>
      <div className="site-header-inner frame">
        <BrandLink />
        <nav className={`main-nav ${open ? "nav-open" : ""}`} id="primary-navigation" ref={links} aria-label="Main navigation">
          {navigation.map(([label, id]) => (
            <a href={`/#${id}`} key={id} onClick={() => followSection(id)} aria-current={(pathname === "/" && active === id) || (pathname.startsWith("/projects/") && id === "projects") ? "location" : undefined}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <MusicToggle disabled={recruiter} />
          <button className="recruiter-toggle" type="button" aria-label="Recruiter mode" title="Recruiter mode" aria-pressed={recruiter} onClick={() => setPreference("recruiter", !recruiter)}>
            <BriefcaseBusiness size={15} aria-hidden="true" />
            <span>Recruiter mode</span>
            <span className="toggle-track" aria-hidden="true"><i /></span>
          </button>
          <button className="menu-toggle" type="button" ref={menu} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="primary-navigation" onClick={toggleMenu}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <div className="reading-progress" aria-hidden="true" />
    </header>
  );
}
