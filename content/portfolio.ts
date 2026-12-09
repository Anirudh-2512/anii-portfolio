export const brandName = "ANII";

export const candidate = {
  name: "Anirudh Singh",
  location: "Bhubaneswar, Odisha, India",
  email: "anirudhsingh25dec@gmail.com",
  phone: "+91 9665600967",
  phoneHref: "+919665600967",
  github: "https://github.com/Anirudh-2512",
  linkedin: "https://linkedin.com/in/anirudh-singh-92387a387",
  degree: "B.Tech in Computer Science and Information Technology",
  degreeShort: "B.Tech CSIT",
  institute: "Institute of Technical Education & Research (ITER)",
  university: "Siksha 'O' Anusandhan University",
  educationYears: "2023–2027",
  graduation: "July 2027",
  availability: "Open to internships and graduate or full-time roles",
  relocation: "Open to relocation",
  headline: "Software, AI & data",
  summary: "Final-year CSIT student at ITER building AI-integrated web applications, REST APIs, and data analysis projects.",
  bio: "I’m a final-year Computer Science and Information Technology student at ITER. My projects span full-stack development, AI-assisted workflows, and exploratory data analysis. I’m interested in building reliable software that helps people make sense of data.",
  roles: ["Software Engineer", "Full Stack Developer", "AI Engineer", "Data Analyst", "System Engineer"],
  interests: ["Quantitative computing", "Financial technology", "High-performance systems", "Distributed systems"],
} as const;

export const assets = {
  car: "/models/apex-car.glb",
  poster: "/images/apex-car.webp",
  mobilePoster: "/images/apex-car-mobile.webp",
  soundtrack: "/audio/apex-f1-background.mp3",
  socialImage: "/images/apex-share.webp",
  portrait: "/images/anirudh-singh.jpg",
  resume: null as string | null,
  cv: null as string | null,
  deloitte: null as string | null,
};

export type Project = {
  slug: string;
  number: string;
  title: string;
  type: string;
  summary: string;
  stack: readonly string[];
  problem: string;
  approach: string;
  workflow: readonly string[];
  functionality: readonly string[];
  limitations: string;
  diagram: "graph" | "legal" | "data";
  live: string;
  repo: string;
};

export const projects = [
  {
    slug: "resume-skill-gap-analyzer",
    number: "01",
    title: "Resume Skill Gap Analyzer",
    type: "AI · 3D visualization",
    summary: "Compare a resume against a job description, explore missing skills in a 3D graph, and get a suggested learning path.",
    stack: ["React", "Vite", "JavaScript", "Groq API", "React Three Fiber", "Three.js", "PDF.js"],
    problem: "It can be difficult to turn the differences between a resume and a job description into a short list of skills to work on.",
    approach: "Extract text from a PDF or TXT resume, compare it with a job description using a Groq-hosted model, then transform the structured response into skill nodes and learning recommendations.",
    workflow: ["PDF or TXT extraction", "LLM-assisted comparison", "Structured skill-gap results", "Interactive graph and learning path"],
    functionality: ["Resume and job description comparison", "Diagnostics and prioritized skill gaps", "Interactive 3D skill graph", "Suggested learning path"],
    limitations: "The model’s output is advisory and depends on the quality of the inputs. Its analysis has no validated ATS scoring or guarantee of hiring outcomes.",
    diagram: "graph",
    live: "https://resume-skill-gap-visualizer.vercel.app/",
    repo: "https://github.com/Anirudh-2512/resume-skill-gap-visualizer",
  },
  {
    slug: "lexichat",
    number: "02",
    title: "LexiChat",
    type: "Full stack · Legal AI",
    summary: "A modular web platform that helps users explore Indian legal questions through a source-grounded AI workflow.",
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "Groq API", "Supabase"],
    problem: "Indian statutes and legal documents can be difficult to navigate, particularly when a reader needs a plain-language explanation and a source they can check.",
    approach: "The linked public implementation uses a modular Next.js interface and server-side API routes to retrieve legal material and generate source-grounded answers.",
    workflow: ["Legal question", "Relevant source retrieval", "AI-assisted explanation", "Answer with source references"],
    functionality: ["AI-assisted legal query workflow", "Responsive modular interface", "Source references and uncertainty handling in the chat flow"],
    limitations: "LexiChat provides general legal information. Consult a qualified lawyer for legal advice. Further module concepts include SmartDocs, DocGuard, CaseSync, CasePredict, LawBrief, ProBono Connect, and LexAudit. This case study focuses on the chat workflow.",
    diagram: "legal",
    live: "https://lexichat-ai.vercel.app/",
    repo: "https://github.com/Anirudh-2512/lexichat-ai",
  },
  {
    slug: "student-performance-analysis",
    number: "03",
    title: "Student Performance Analysis",
    type: "Data analytics · SQL",
    summary: "An exploratory analysis of 60 synthetic student records using SQL, Python, and reproducible charts.",
    stack: ["Python", "MySQL", "SQL", "Pandas", "Matplotlib", "Jupyter Notebook", "HTML/CSS"],
    problem: "A table of marks and attendance makes it hard to see how performance varies by subject or to explore patterns in the records.",
    approach: "Load and check the synthetic dataset, compute grouped summaries with SQL, and use Pandas and Matplotlib to chart subject-level comparisons and explore the relationship between attendance and marks.",
    workflow: ["60 synthetic records", "Data validation", "SQL and Pandas summaries", "Exploratory charts"],
    functionality: ["Subject-wise comparisons", "SQL aggregations", "Exploratory attendance correlation", "Notebook and visual summary"],
    limitations: "All 60 records are synthetic. The patterns are examples from this dataset and cannot establish causation or support conclusions about real students.",
    diagram: "data",
    live: "https://student-performance-analysis-wine.vercel.app/",
    repo: "https://github.com/Anirudh-2512/student-performance-analysis",
  },
] as const satisfies readonly Project[];

const hackerRank = "https://www.hackerrank.com/certificates/";
export const credentials = [
  { issuer: "HackerRank", title: "SQL (Advanced)", url: hackerRank + "1edaf19041af" },
  { issuer: "HackerRank", title: "REST API (Intermediate)", url: hackerRank + "f424ae3ed2c2" },
  { issuer: "HackerRank", title: "JavaScript (Intermediate)", url: hackerRank + "03b9baa92f93" },
  { issuer: "HackerRank", title: "Software Engineer", url: hackerRank + "127f8fa8c313" },
  { issuer: "HackerRank", title: "Java (Basic)", url: hackerRank + "68916a70e294" },
  { issuer: "HackerRank", title: "Python (Basic)", url: hackerRank + "7269752565ff" },
  { issuer: "HackerRank", title: "React (Basic)", url: hackerRank + "bccb1f4c55e3" },
  { issuer: "HackerRank", title: "CSS (Basic)", url: hackerRank + "065b82e36c8d" },
  { issuer: "HackerRank", title: "Problem Solving (Intermediate)", url: hackerRank + "7b05d862fc02" },
  { issuer: "IBM SkillsBuild", title: "Artificial Intelligence Fundamentals", url: "https://www.credly.com/badges/2d62644f-7a3e-4636-9807-854552e76f01/linked_in_profile" },
  { issuer: "Deloitte · Forage", title: "Technology Job Simulation", url: assets.deloitte, detail: "Completed March 26, 2026 · Practical coding and development tasks" },
] as const;

export const hackathons = [
  { title: "INCEPTRIX 2.0", venue: "JAIN University, Bengaluru", role: "Participant" },
  { title: "CodeForDe", venue: "ARTPARK, IISc Bengaluru", role: "Participant" },
] as const;

export const skills = [
  { name: "Languages", items: ["Java", "Python", "JavaScript", "SQL", "TypeScript", "C++ (foundational)"], evidence: ["01", "02", "03"] },
  { name: "Core CS", items: ["OOP", "DSA", "DBMS", "Operating systems", "Networking fundamentals"], evidence: [] },
  { name: "Web", items: ["React", "Next.js", "Node.js", "Express", "HTML", "CSS", "Tailwind CSS", "REST APIs"], evidence: ["01", "02"] },
  { name: "Data", items: ["MySQL", "MongoDB", "Pandas", "Matplotlib", "Exploratory data analysis"], evidence: ["03"] },
  { name: "AI", items: ["Groq API", "LLM integration", "Prompt engineering"], evidence: ["01", "02"] },
  { name: "Tools", items: ["Git", "GitHub", "Linux", "Docker fundamentals", "VS Code", "Vercel", "Vite", "Jupyter"], evidence: ["01", "02", "03"] },
  { name: "Graphics", items: ["Three.js", "React Three Fiber", "Framer Motion"], evidence: ["01"] },
] as const;

export const navigation = [
  ["Home", "home"], ["About", "about"], ["Projects", "projects"], ["Skills", "skills"], ["Certifications", "certifications"], ["Contact", "contact"],
] as const;
