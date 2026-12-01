import type { ProcessStep } from "./types";

/**
 * How working with us goes, in order. The timeline in process.tsx draws one segment per step.
 * `icon` picks one of the line icons drawn there: talk, preview, offer or deal.
 */
export const process: ProcessStep[] = [
  {
    title: "Stăm de vorbă",
    description: "Ne spui ce ai în minte, iar noi ne gândim la soluția potrivită.",
    icon: "talk",
  },
  {
    title: "Îți arătăm o mostră",
    description:
      "Facem o mică previzualizare a ce vrei: un site, un clip sau o grafică. Vezi direcția înainte să decizi.",
    icon: "preview",
  },
  {
    title: "Stabilim oferta",
    description: "Dacă îți place, punem în scris ce include proiectul, termenul și prețul.",
    icon: "offer",
  },
  {
    title: "Batem palma",
    description: "Ne înțelegem, semnăm și ne apucăm de treabă.",
    icon: "deal",
  },
];
