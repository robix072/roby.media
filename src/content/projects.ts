import type { Project } from "./types";

/**
 * Real, live work only. Screenshots live in public/work as <slug>-<n>.webp, captured at 1440×900
 * past each site's intro screen and cookie banner. Re-capture them when a site changes.
 */
export const projects: Project[] = [
  {
    slug: "urgentbroker",
    title: "Urgent Broker",
    kind: "Site web",
    year: "2026",
    url: "https://urgentbroker.ro",
    summary: "Un broker de credite explicat ca un șantier, de la schiță la chei.",
    description:
      "Site pentru un broker de credite. Simulatorul de rată, drumul de la cerere la oferte și costul total al creditului sunt desenate ca un plan tehnic, pe hârtie crem, cu o casă care se construiește pe măsură ce derulezi.",
    role: ["Concept", "Design", "Dezvoltare web"],
    images: [
      { src: "/work/urgentbroker-0.webp", alt: "Prima pagină Urgent Broker: titlul „De la schiță la chei” și simulatorul de rată, lângă o mașină desenată izometric." },
      { src: "/work/urgentbroker-1.webp", alt: "Secțiunea „Cum se construiește”, cu o macara și fundația unei case desenate ca un plan." },
      { src: "/work/urgentbroker-2.webp", alt: "Aceeași secțiune mai târziu: casa e construită și cererea primește oferte de la parteneri." },
    ],
  },
  {
    slug: "elytra",
    title: "Elytra",
    kind: "Site web",
    year: "2026",
    url: "https://elytra.ro",
    summary: "Credite bancare, IFN și refinanțare, pe un albastru calm.",
    description:
      "Site pentru un broker de credite. Un simulator arată suma, perioada și costul total înainte de prima discuție, iar fiecare nevoie, de la nevoi personale la refinanțare sau o casă nouă, are drumul ei clar.",
    role: ["Concept", "Design", "Dezvoltare web"],
    images: [
      { src: "/work/elytra-0.webp", alt: "Prima pagină Elytra pe albastru: „Planurile tale. Creditul potrivit. Mai simplu.” și un simulator de credit." },
      { src: "/work/elytra-1.webp", alt: "Carduri care explică opțiunile, condițiile și sprijinul, deasupra unei fotografii de interior." },
    ],
  },
  {
    slug: "xbr",
    title: "XBR",
    kind: "Site web",
    year: "2026",
    url: "https://xbr.ro",
    summary: "Analiză, comparație și dosar de credit, pe negru și portocaliu.",
    description:
      "Site pentru un broker de credite care citește cifrele clientului și îi arată variantele, cu costul fiecăreia. Un calculator de rată orientativ și cinci drumuri către o decizie, pe un fundal întunecat cu o linie de lumină portocalie.",
    role: ["Concept", "Design", "Dezvoltare web"],
    images: [
      { src: "/work/xbr-0.webp", alt: "Prima pagină XBR: „Găsim creditul care ți se potrivește. Tu decizi.” și un calculator de rată." },
      { src: "/work/xbr-1.webp", alt: "Un orizont portocaliu pe negru, cu titlul „Șase drumuri către o decizie bună”." },
      { src: "/work/xbr-2.webp", alt: "Serviciile XBR legate printr-o linie: credit ipotecar, refinanțare, finanțare IFN, analiza Biroului de Credit și ghid." },
    ],
  },
  {
    slug: "lyandrxw-gfx",
    title: "lyandrxw GFX",
    kind: "Portofoliu de artist",
    year: "2026",
    url: "https://gfx.lyandrxw.com",
    summary: "Cover art, videoclipuri și vizualuri de scenă pentru artiști.",
    description:
      "Portofoliul vizual lyandrxw, prezentat ca un tracklist: un videoclip făcut în Unreal Engine 5, vizualuri pentru concerte și festivaluri, coperți de single și album lucrate în Blender și Photoshop și un personaj 3D.",
    role: ["Concept", "Design", "Dezvoltare web"],
    images: [
      { src: "/work/lyandrxw-gfx-0.webp", alt: "Logo-ul lyandrxw cu litere gotice argintii, peste o imagine portocalie și întunecată." },
      { src: "/work/lyandrxw-gfx-1.webp", alt: "Tracklist-ul lucrărilor, fiecare titlu scris cu alt font, unul evidențiat pe galben." },
      { src: "/work/lyandrxw-gfx-2.webp", alt: "Un cadru glitch în verde și albastru, din secțiunea „Wreck it”." },
    ],
  },
  {
    slug: "andrxw-world",
    title: "andrxw World",
    kind: "Experiență interactivă",
    year: "2026",
    url: "https://world.lyandrxw.com",
    summary: "Lumea unui artist independent, construită ca un joc 3D.",
    description:
      "Un spațiu 3D interactiv pentru andrxw, artist și producător independent. Portofoliul, muzica, vizualurile și pluginurile au fiecare locul lor într-o lume din voxeli prin care te plimbi.",
    role: ["Concept", "Design", "Dezvoltare web", "3D"],
    images: [
      { src: "/work/andrxw-world-0.webp", alt: "Logo-ul andrxw construit din voxeli violet, într-o lume întunecată cu lumini colorate." },
      { src: "/work/andrxw-world-1.webp", alt: "Un drum de voxeli violet care șerpuiește prin lume." },
      { src: "/work/andrxw-world-2.webp", alt: "Un studio de muzică din voxeli, cu semnul „Studio” aprins în roz." },
    ],
  },
];
