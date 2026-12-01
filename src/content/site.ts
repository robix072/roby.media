/** Content entry point. Edit individual modules to swap data without changing components. */
export { projects } from "./projects";
export { packages } from "./packages";
export { process } from "./process";
export { showcase } from "./showcase";
export type { Project, ProjectImage, ServicePackage, ProcessStep, ShowcaseItem } from "./types";

export const site = {
  name: "roby.media",
  description:
    "Producție și editare video independentă. Filme gândite pentru branduri, oameni și locuri care au o poveste de spus.",
  email: "contact@roby.media",
  phone: { label: "+40 775 348 360", href: "tel:+40775348360" },
  /**
   * The contact popup: a screenplay page whose blanks the visitor fills in. Submitting opens an
   * email draft (mailto) written as the scene; the site sends nothing itself, and the copy says so.
   * {name} is the visitor's name as typed; {NAME} is the same in capitals, as a character cue.
   */
  screenplay: {
    title: "Completează spațiile goale. Scena e despre tine.",
    close: "Închide",
    scene: "SCENA 1",
    header: "roby.media · scenariu de lucru",
    page: "1.",
    slug: "INT. UN BIROU OARECARE — ZI",
    namePlaceholder: "numele tău",
    nameLabel: "Numele tău",
    afterName: "își face o cafea și deschide roby.media. Are în minte",
    kindsLabel: "Ce ai în minte",
    kinds: ["un site", "un clip", "grafică", "ceva încă fără nume"],
    cueFallback: "TU",
    parenthetical: "(fără să ocolească subiectul)",
    messageLabel: "Mesajul tău",
    messagePlaceholder: "Spune-ne ce vrei să facem, cu vorbele tale.",
    characterFallback: "Personajul",
    beforeEmail: "lasă pe masă adresa",
    emailPlaceholder: "adresa@ta.ro",
    emailLabel: "Adresa ta de email",
    beforePhone: "și, dacă vrea, un număr de telefon",
    phonePlaceholder: "opțional",
    phoneLabel: "Numărul tău de telefon, opțional",
    transition: "TĂIEM LA:",
    submit: "Trage cadrul",
    note: "Se deschide o ciornă în aplicația ta de email. O trimiți tu.",
    errors: {
      name: "lipsește personajul",
      message: "replica e goală",
      email: "fără adresă nu te găsim",
      emailInvalid: "adresa pare greșită",
    },
    // The email draft is the scene itself, in plain text.
    subject: "Scena 1: {name}",
    mailLines: {
      wants: "Are în minte {kind}.",
      contact: "{name} lasă pe masă adresa {email}",
      phone: " și numărul {phone}",
      cut: "TĂIEM LA: roby.media",
    },
    end: {
      label: "SFÂRȘITUL SCENEI 1",
      title: "Dubla e bună.",
      text: "Ciorna e deschisă în aplicația ta de email. Trimite-o și continuăm de acolo.",
      fallback: "Nu s-a deschis? Scrie-ne la",
      orCall: "sau sună la",
      close: "Închide scenariul",
      caption: "SCENA 1 · DUBLA 1",
      fadeOut: "FADE OUT.",
    },
  },
  navigation: [
    { label: "Lucrări", href: "#work" },
    { label: "Servicii", href: "#services" },
    { label: "Soluții", href: "#solutions" },
    { label: "Portofoliu", href: "/portofoliu" },
  ],
  hero: {
    headline: {
      lead: ["O poveste", "bună."],
      tail: "Spusă",
      selected: "frumos.",
    },
    // Full-bleed hero photo. The drawn outline in hero-film.tsx is traced from this exact image.
    photo: "/hero/film-strip.png",
    photoAlt:
      "Prim-plan cu o bandă de film luminată în albastru intens, cu o dâră de lumină portocalie.",
  },
  work: {
    label: "Lucrări alese",
    title: "Făcute ca să fie folosite.",
    description:
      "Site-uri, grafică și experiențe interactive, toate online acum. Alege un proiect ca să afli mai multe.",
    live: "Vezi site-ul live",
    roleLabel: "Ce am făcut",
    close: "Închide proiectul",
  },
  services: {
    label: "Ce facem",
    title: "Ideea. Filmarea.\nSenzația de final.",
    description:
      "Un partener complet de producție sau mâna de ajutor de care are nevoie proiectul tău.",
    sceneLabel: "Scena",
    stepsLabel: "Cum decurge",
    cta: "Hai să vorbim despre asta",
    // One clapperboard cut along its seam, so the top stick can swing from the hinge pin.
    slate: {
      board: "/services/slate-board.webp",
      clapper: "/services/slate-top.webp",
      production: "Prod.",
    },
  },
  solutions: {
    label: "Soluții la comandă",
    title: "Trei site-uri.\nUn singur CRM.",
    description:
      "Pentru rețeaua de brokeri din spatele XBR, Elytra și Urgent Broker am construit un CRM pe felul lor de lucru. Cererile, apelurile, dosarele și comisioanele stau într-un singur loc, iar ce se repetă se face singur.",
    // The CRM is private and full of real clients, so the site shows a rebuilt copy with invented data.
    demoNote: "Date demonstrative. CRM-ul real e privat, iar clienții lui rămân ai lui.",
    replay: "Rulează din nou",
    stepLabel: "Pasul",
    done: "Gata: o cerere, de la formular la comision.",
    tryIt: "Testează-l tu",
    backToStory: "Înapoi la demonstrație",
    window: "CRM Brokeri",
    nav: ["Acasă", "Cereri", "Sună clienții", "Dosare", "Comisioane", "Automatizări"],
    activeNav: 2,
    listTitle: "De sunat azi",
    newBadge: "Nou",
    leads: [
      { name: "Maria I.", site: "xbr.ro", want: "Nevoi personale", when: "acum" },
      { name: "Andrei P.", site: "elytra.ro", want: "Refinanțare", when: "acum 2 ore" },
      { name: "Elena D.", site: "urgentbroker.ro", want: "Credit ipotecar", when: "ieri" },
    ],
    lead: {
      name: "Maria Ionescu",
      phone: "07•• ••• 214",
      site: "xbr.ro",
      statuses: ["Cerere nouă", "Sunată", "Interesată"],
      fields: [
        { label: "Ce vrea", value: "Credit de nevoi personale" },
        { label: "Suma", value: "30.000 lei / 24 luni" },
        { label: "Venit", value: "6.200 lei", fromCall: true },
        { label: "Oraș", value: "Cluj-Napoca", fromCall: true },
      ],
      sms: "SMS trimis: „Mulțumim! Te sunăm în câteva minute.”",
      summary: "Rezumatul apelului a completat fișa",
      dossier: "Dosar deschis · actele cerute pe WhatsApp",
      documents: ["Carte de identitate", "Adeverință de venit", "Extras de cont"],
      commission: { label: "Comision împărțit între parteneri", value: "1.250 lei" },
    },
    automations: [
      { time: "00:00", when: "Vine o cerere nouă", then: "Clientul ajunge primul pe lista de apeluri" },
      { time: "00:02", when: "Cererea e înregistrată", then: "Clientul primește un SMS de la site" },
      { time: "00:05", when: "Se termină apelul", then: "Rezumatul trece venitul și orașul în fișă" },
      { time: "00:07", when: "Clientul e interesat", then: "Se deschide dosarul și pleacă lista de acte" },
      { time: "00:09", when: "Banca plătește", then: "Comisionul se împarte singur între parteneri" },
    ],
    // The test mode: a small simulated CRM. Everything stays in the browser; nothing is sent anywhere.
    demo: {
      hint: "Alege un client și folosește butoanele. Totul e simulat, nimic nu pleacă nicăieri.",
      newLead: "Simulează o cerere",
      empty: "Alege un client din listă.",
      call: "Sună",
      calling: "Se sună…",
      interested: "E interesat",
      notInterested: "Nu e interesat",
      upload: "Încarcă",
      uploaded: "Primit",
      toBank: "Trimite la bancă",
      atBank: "Dosarul e la bancă. Aștepți răspunsul.",
      bankApproves: "Banca aprobă",
      approved: "Creditul e aprobat. Banca plătește comisionul.",
      paid: "Comision încasat",
      archived: "Clientul e în arhivă. Poți reveni oricând la el.",
      commissionRate: 0.03,
      split: [
        { who: "Brokerul", share: 0.6 },
        { who: "Proprietarul site-ului", share: 0.4 },
      ],
      statuses: {
        new: "Cerere nouă",
        called: "Sunat",
        interested: "Interesat",
        bank: "La bancă",
        approved: "Aprobat",
        paid: "Comision încasat",
        lost: "Arhivat",
      },
      events: {
        lead: "Cerere nouă de pe {site}. Clientul e primul pe listă.",
        sms: "SMS trimis: „Mulțumim! Te sunăm în câteva minute.”",
        summary: "Rezumatul apelului a completat venitul și orașul.",
        dossier: "Dosar deschis. Lista de acte a plecat pe WhatsApp.",
        docs: "Actele sunt complete. Cererea pentru bancă s-a completat singură.",
        commission: "Comisionul s-a împărțit între parteneri.",
        lost: "Clientul a fost mutat în arhivă.",
      },
      leads: [
        { name: "Maria Ionescu", site: "xbr.ro", want: "Nevoi personale", amount: 30000, months: 24, phone: "07•• ••• 214", status: "new" },
        { name: "Andrei Popa", site: "elytra.ro", want: "Refinanțare", amount: 85000, months: 60, phone: "07•• ••• 583", status: "called", income: "9.400 lei", city: "Iași" },
        { name: "Elena Dumitru", site: "urgentbroker.ro", want: "Credit ipotecar", amount: 320000, months: 300, phone: "07•• ••• 907", status: "interested", income: "14.800 lei", city: "București", docs: [true, true, false] },
      ],
      pool: [
        { name: "Ioana Marin", site: "urgentbroker.ro", want: "Nevoi personale", amount: 20000, months: 36, phone: "07•• ••• 132", income: "5.300 lei", city: "Brașov" },
        { name: "Radu Stan", site: "xbr.ro", want: "Credit auto", amount: 60000, months: 48, phone: "07•• ••• 476", income: "8.100 lei", city: "Timișoara" },
        { name: "Cristina Vasile", site: "elytra.ro", want: "Credit ipotecar", amount: 410000, months: 360, phone: "07•• ••• 018", income: "17.600 lei", city: "Constanța" },
        { name: "Mihai Toma", site: "xbr.ro", want: "Refinanțare", amount: 45000, months: 48, phone: "07•• ••• 655", income: "7.200 lei", city: "Oradea" },
      ],
      fallbackIncome: "6.200 lei",
      fallbackCity: "Cluj-Napoca",
    },
  },
  // The section after Solutions; its background is the pieces in showcase.ts.
  more: {
    label: "Portofoliu",
    title: "Nu ți-ai găsit ideea?",
    description: "Răsfoiește tot ce am făcut. Poate una dintre lucrări seamănă cu ce ai în minte.",
    cta: "Vezi tot portofoliul",
  },
  portfolio: {
    label: "Portofoliu",
    title: "Tot portofoliul.",
    description:
      "Tot ce am făcut, într-un singur loc. Lista crește pe măsură ce terminăm proiecte.",
    back: "Înapoi la site",
    live: "Vezi live",
  },
  process: {
    title: "Cum procedăm?",
    note: {
      lead: "Fără bani în avans.",
      text: "Discuția și mostra nu te obligă la nimic, iar oferta o semnezi doar dacă îți place.",
    },
  },
  contact: {
    fadeIn: "FADE IN:",
    title: "Următoarea scenă\ne a ta.",
    description:
      "Scrie-ne pe scurt ce ai în minte, chiar și o idee pe jumătate. Restul îl punem la punct împreună.",
    cta: "Hai să vorbim",
    write: "Scrie-ți scena",
    openPage: "Deschide scenariul și completează-l",
    emailLabel: "Email",
    phoneLabel: "Telefon",
  },
  footer: {
    year: "2026",
    description: "Filme gândite. Făcute împreună.",
    copyright: "Toate drepturile rezervate.",
    backToTop: "Înapoi sus",
  },
  ui: {
    home: "pagina principală",
    mainNavigation: "Navigație principală",
    mobileNavigation: "Navigație pe mobil",
    menu: "Meniu",
    closeMenu: "Închide meniul",
    skipLink: "Sari la conținut",
    // Phone carousels: the group of dots under each swipeable list.
    carousel: "Alege cardul",
  },
};
