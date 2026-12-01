import type { ServicePackage } from "./types";

/** Replace, reorder, add or remove packages here. Optional price and inclusions render automatically. */
export const packages: ServicePackage[] = [
  {
    id: "video-production",
    title: "Producție video",
    description:
      "Filme de brand, campanii și povești care merită împărtășite. Ne ocupăm de direcția creativă, planificare și filmare.",
    tags: ["Filme de brand", "Reclame", "Filme de eveniment"],
    steps: [
      {
        title: "Brief",
        description: "Vorbim despre ideea ta, despre publicul tău și despre ce trebuie să facă filmul.",
      },
      {
        title: "Plan",
        description: "Conceptul, locațiile și programul, stabilite înainte să pornească vreo cameră.",
      },
      {
        title: "Filmare",
        description: "Ne ocupăm de filmare, apoi transformăm materialul în filmul final.",
      },
    ],
  },
  {
    id: "editing-post",
    title: "Editare și post-producție",
    description:
      "Locul unde povestea își găsește ritmul. Editare, culoare și sunet lucrate cu grijă, care leagă fiecare cadru.",
    tags: ["Editare video", "Corecție de culoare", "Sound design"],
    steps: [
      {
        title: "Predare",
        description: "Ne trimiți materialul și ne spui ce trebuie să facă filmul.",
      },
      {
        title: "Primul montaj",
        description: "Găsim povestea și structura, apoi trecem împreună prin observațiile tale.",
      },
      {
        title: "Finalizare",
        description: "Culoare, sunet și exporturi finale pentru oriunde va rula filmul.",
      },
    ],
  },
  {
    id: "social-content",
    title: "Conținut care leagă oameni",
    description:
      "Filme făcute pentru felul în care oamenii se uită. Conținut scurt, cu o idee clară și un motiv să rămâi până la final.",
    tags: ["Conținut social", "Reels", "Variante scurte de campanie"],
    steps: [
      {
        title: "Unghi",
        description: "Găsim singura idee care merită făcută și locul unde ar trebui să ruleze.",
      },
      {
        title: "Producție",
        description: "Filmăm ceva nou sau îl montăm din materialul pe care îl ai deja.",
      },
      {
        title: "Publicare",
        description: "Primești fiecare variantă la dimensiunea potrivită pentru platforma unde ajunge.",
      },
    ],
  },
];
