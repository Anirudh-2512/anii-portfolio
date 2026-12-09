import type { Project } from "@/content/portfolio";

export function ProjectDiagram({ variant }: { variant: Project["diagram"] }) {
  return (
    <figure className={`project-diagram diagram-${variant}`}>
      {variant === "graph" && (
        <svg viewBox="0 0 440 216" aria-hidden="true">
          <g className="diagram-guide" fill="none" strokeDasharray="3 6">
            <ellipse cx="224" cy="112" rx="121" ry="48" transform="rotate(-17 224 112)" />
            <ellipse cx="224" cy="112" rx="151" ry="69" transform="rotate(-17 224 112)" />
            <path d="M222 19v167M46 111h345" />
          </g>
          <g fill="none" className="graph-edges">
            <path d="m128 80 85 31 92-65m-92 65 108 26m-108-26-22 48m22-48-124 31m124-31 35-72m-120 41-39 62m216-96 16 91m-130 22 130-22" />
          </g>
          <g className="graph-nodes">
            <circle cx="128" cy="80" r="6" /><circle cx="305" cy="46" r="7" />
            <circle cx="321" cy="137" r="8" /><circle cx="191" cy="159" r="5" />
            <circle cx="89" cy="142" r="5" /><circle cx="248" cy="39" r="5" />
            <circle cx="213" cy="111" r="10" className="graph-main" />
            <circle cx="213" cy="111" r="18" fill="none" stroke="currentColor" />
          </g>
          <text x="107" y="63">RESUME</text><text x="278" y="31">ROLE</text><text x="300" y="160">SKILL GAP</text>
        </svg>
      )}
      {variant === "legal" && (
        <svg viewBox="0 0 440 216" aria-hidden="true">
          <g className="diagram-guide" fill="none"><path d="M47 108h346M220 21v167" strokeDasharray="4 6" /><rect x="92" y="28" width="245" height="148" rx="2" /></g>
          <path d="M110 48h202v118H110z" className="diagram-paper-back" />
          <path d="M130 38h152l28 28v89H130z" className="diagram-paper" />
          <path d="M282 38v29h28M155 91h115m-115 13h100m-100 13h106m-106 13h60" className="diagram-paper-lines" />
          <rect x="237" y="111" width="107" height="47" rx="3" className="diagram-callout" />
          <path d="m249 133 4 4 8-10m9 5h57m-57 9h38" className="diagram-paper-lines" />
          <text x="155" y="76">LEGAL QUERY</text>
        </svg>
      )}
      {variant === "data" && (
        <svg viewBox="0 0 440 216" aria-hidden="true">
          <g className="diagram-guide" fill="none">
            <path d="M88 44h262M88 70h262M88 96h262M88 122h262M88 148h262M88 30v118" />
          </g>
          <g className="diagram-bars">
            <path d="M112 98h25v50h-25zM160 71h25v77h-25zM208 84h25v64h-25zM256 55h25v93h-25zM304 66h25v82h-25z" />
          </g>
          <path className="diagram-trend" d="m113 94 58-23 47 13 49-29 49 11" fill="none" />
          <text x="108" y="170">MATH</text><text x="154" y="170">SCI.</text><text x="203" y="170">ENG.</text><text x="249" y="170">SOC.</text><text x="298" y="170">COMP.</text>
        </svg>
      )}
      <figcaption>{variant === "data" ? "Illustrative chart" : "Concept diagram"}</figcaption>
    </figure>
  );
}
