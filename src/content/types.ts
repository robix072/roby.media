/** One screenshot or still, sized like the captures in public/work (1440×900). */
export type ProjectImage = { src: string; alt: string };

export type Project = {
  slug: string;
  title: string;
  /** What kind of work it is: a website, an interactive piece, a film… */
  kind: string;
  year: string;
  /** The live address, shown without the protocol. */
  url: string;
  /** One line for the index. */
  summary: string;
  description: string;
  /** What we did on it. */
  role: string[];
  /** The first image is the cover used in the hover preview. */
  images: ProjectImage[];
};

/** One piece of work for the showcase background and the /portofoliu page. */
export type ShowcaseItem = {
  type: "image" | "video";
  /** Path under public, e.g. /work/xbr-0.webp or /showcase/clip.mp4. */
  src: string;
  /** Videos only: the still shown before the clip plays and with reduced motion. */
  poster?: string;
  alt: string;
  /** The project it comes from. */
  title: string;
  /** What kind of work it is: Site web, Film, Grafică… */
  kind: string;
  /** Where to see it live, if anywhere. */
  href?: string;
};

/** Line icons drawn in process.tsx. */
export type ProcessIcon = "talk" | "preview" | "offer" | "deal";

export type ProcessStep = { title: string; description: string; icon?: ProcessIcon };

export type ServicePackage = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  /** How this service runs, in a few short steps. */
  steps: ProcessStep[];
  price?: string;
  inclusions?: string[];
};
