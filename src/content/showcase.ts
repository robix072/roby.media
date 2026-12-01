import type { ShowcaseItem } from "./types";

/**
 * Pieces of our work: the moving background of the "Nu ți-ai găsit ideea?" section and the
 * full list on /portofoliu. Add, change or remove entries here; the components follow.
 *
 * - Images: any still, ideally 16:10 like the 1440×900 captures in public/work.
 * - Videos: short, muted loops (.mp4 or .webm, a few seconds, ideally under 2 MB) in
 *   public/showcase, each with a `poster` still. The poster shows until the clip plays,
 *   and is all that shows with reduced motion.
 * - Order matters: the background deals items into columns in this order, so mix kinds.
 * Real work only; never add sample or invented pieces.
 */
export const showcase: ShowcaseItem[] = [
  {
    type: "image",
    src: "/work/urgentbroker-0.webp",
    alt: "Prima pagină Urgent Broker: titlul „De la schiță la chei” și simulatorul de rată.",
    title: "Urgent Broker",
    kind: "Site web",
    href: "https://urgentbroker.ro",
  },
  {
    type: "image",
    src: "/work/lyandrxw-gfx-0.webp",
    alt: "Logo-ul lyandrxw cu litere gotice argintii, peste o imagine portocalie și întunecată.",
    title: "lyandrxw GFX",
    kind: "Portofoliu de artist",
    href: "https://gfx.lyandrxw.com",
  },
  {
    type: "image",
    src: "/work/andrxw-world-0.webp",
    alt: "Logo-ul andrxw construit din voxeli violet, într-o lume întunecată cu lumini colorate.",
    title: "andrxw World",
    kind: "Experiență interactivă",
    href: "https://world.lyandrxw.com",
  },
  {
    type: "image",
    src: "/work/xbr-1.webp",
    alt: "Un orizont portocaliu pe negru, cu titlul „Șase drumuri către o decizie bună”.",
    title: "XBR",
    kind: "Site web",
    href: "https://xbr.ro",
  },
  {
    type: "image",
    src: "/work/elytra-0.webp",
    alt: "Prima pagină Elytra pe albastru, cu un simulator de credit.",
    title: "Elytra",
    kind: "Site web",
    href: "https://elytra.ro",
  },
  {
    type: "image",
    src: "/work/lyandrxw-gfx-2.webp",
    alt: "Un cadru glitch în verde și albastru, din secțiunea „Wreck it”.",
    title: "lyandrxw GFX",
    kind: "Portofoliu de artist",
    href: "https://gfx.lyandrxw.com",
  },
  {
    type: "image",
    src: "/work/urgentbroker-2.webp",
    alt: "Casa desenată ca un plan e construită, iar cererea primește oferte de la parteneri.",
    title: "Urgent Broker",
    kind: "Site web",
    href: "https://urgentbroker.ro",
  },
  {
    type: "image",
    src: "/work/andrxw-world-2.webp",
    alt: "Un studio de muzică din voxeli, cu semnul „Studio” aprins în roz.",
    title: "andrxw World",
    kind: "Experiență interactivă",
    href: "https://world.lyandrxw.com",
  },
  {
    type: "image",
    src: "/work/xbr-2.webp",
    alt: "Serviciile XBR legate printr-o linie: credit ipotecar, refinanțare, finanțare IFN și ghid.",
    title: "XBR",
    kind: "Site web",
    href: "https://xbr.ro",
  },
  {
    type: "image",
    src: "/work/lyandrxw-gfx-1.webp",
    alt: "Tracklist-ul lucrărilor, fiecare titlu scris cu alt font, unul evidențiat pe galben.",
    title: "lyandrxw GFX",
    kind: "Portofoliu de artist",
    href: "https://gfx.lyandrxw.com",
  },
  {
    type: "image",
    src: "/work/elytra-1.webp",
    alt: "Carduri care explică opțiunile, condițiile și sprijinul, deasupra unei fotografii de interior.",
    title: "Elytra",
    kind: "Site web",
    href: "https://elytra.ro",
  },
  {
    type: "image",
    src: "/work/andrxw-world-1.webp",
    alt: "Un drum de voxeli violet care șerpuiește prin lume.",
    title: "andrxw World",
    kind: "Experiență interactivă",
    href: "https://world.lyandrxw.com",
  },
  {
    type: "image",
    src: "/work/urgentbroker-1.webp",
    alt: "Secțiunea „Cum se construiește”, cu o macara și fundația unei case desenate ca un plan.",
    title: "Urgent Broker",
    kind: "Site web",
    href: "https://urgentbroker.ro",
  },
  {
    type: "image",
    src: "/work/xbr-0.webp",
    alt: "Prima pagină XBR: „Găsim creditul care ți se potrivește. Tu decizi.” și un calculator de rată.",
    title: "XBR",
    kind: "Site web",
    href: "https://xbr.ro",
  },
  // A video loop looks like this:
  // {
  //   type: "video",
  //   src: "/showcase/nume-clip.mp4",
  //   poster: "/showcase/nume-clip.webp",
  //   alt: "Ce se vede în clip.",
  //   title: "Numele proiectului",
  //   kind: "Film de prezentare",
  // },
];
