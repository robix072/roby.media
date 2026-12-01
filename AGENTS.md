# roby.media project guide

This guide is the map of the project: start here, then read only the files a change touches. After a series of changes, record them here and delete whatever is now outdated. Keep it short.

## Current site

Next.js App Router with TypeScript and plain CSS. Single-page portfolio for an independent video production and editing agency. The site is in Romanian (`lang="ro"`); write all copy, labels and alt text in Romanian with proper diacritics (ș, ț with a comma).

## Section plan

Each section has one job and borrows one detail from the craft. Hero and Work are the bold ones; the rest stay quiet so the site doesn't turn into a stack of effects.

| # | Section | Its job | Borrowed detail | Status |
| --- | --- | --- | --- | --- |
| 1 | Hero | Make the visitor feel the idea | Film strip that draws itself, selected-word box | Done |
| 2 | Work (`#work`) | Prove it with real, live work: sites now, films and graphics later | Index on a blueprint grid, browser-framed previews | Done |
| 3 | Services (`#services`) | Say what can be hired and how each one runs | Call sheet with a real slate, on burned film | Done |
| 4 | Solutions (`#solutions`) | Show that we build custom tools for each company, through the broker CRM | Edit timeline of automations with a playhead | Done |
| 5 | More work (`#more`) | Catch visitors who haven't found their idea yet and send them to `/portofoliu` | A tilted wall of our own frames, drifting with the scroll | Done |
| 6 | Process (`#process`) | Show what working together is like, so starting feels safe | One line through the steps that draws itself | Done |
| 7 | Contact (`#contact`) | Ask for the conversation | A blank screenplay page the visitor fills in, ended by a camera flash | Done |

## Design direction

A dark, cinematic site built from a strict three-color palette, with the look and language of film and editing tools. The direction came from a reel on three-color palettes. The closest of its references was a video editor's hero in charcoal, royal blue and tangerine, so the site uses those three colors.

- **The hero makes the idea.** A full-bleed film strip draws itself and becomes a photograph, with a big headline over it. Spend the boldness there and keep the sections below it quiet.
- **Borrow details from the craft.** The selected-word box with its handles comes from editor UI, and the timecode and small mono labels come from slates. Add a detail only if it belongs on a set or in an edit suite.
- **Color has a job.** Charcoal dominates, blue is second and tangerine is the smallest share. Tangerine appears in every section because it leads the eye down the page: a marker on each section label, every text link, and one larger moment per section (the line under the pointed Work row, the Services slate and burn, the "Vezi tot portofoliul" button, the Process line, the Contact shutter button).
- **Keep it readable and restrained.** Body text stays readable, layouts stay spacious and motion stays restrained. Motion plays once or answers the visitor; it never decorates on a loop.
- **Stay honest.** Copy is plain and in sentence case. No fake form submissions, unsupported claims or invented work.

### Color palette

Defined as tokens in `globals.css`, and nothing else adds a hue:

| Color | Token | Value | Role |
| --- | --- | --- | --- |
| Charcoal | `--paper` | `#191a23` | Carries the page. `--surface` (`#21232e`) and `--night` (`#0e1019`, the film photo's darkest tone, where the hero starts) are its lighter and darker steps. |
| Royal blue | `--blue` | `#105bff` | Carries the atmosphere: the film's glow, the selected-word box, the faint pools in the Services film and the contact section's background, with lighter tints (`#8db0ff`, `#5b8dff`) for the hero's drawn outline. Not for buttons or body text. |
| Tangerine | `--accent` | `#ff8a00` | Marks actions and live signals, and leads the eye through each section. `--accent-hover` is `#ff9f33`, and text on it uses `--on-accent` (`#191a23`). |

Neutrals are tinted to match the charcoal: `--ink` (`#f2f3f7`) for text, `--muted` (`#a9adbd`) for secondary text, `--line` (`#363947`) for rules and `--beam` (`#3b3e4d`) for the segmented selector's sliding beam, which is never near-white. Use the tokens rather than new hex values.

Existing exceptions are tints of these same colors, such as the darker tangerine `#9a4f00` for pen marks and notes on the light screenplay page, plus white overlays on the photo and the contact section. The contact section sets `--on-accent` to white because its background is blue. The generated slate and light leak keep their own tones.

### Typography

Fonts load through `next/font/google` in `layout.tsx`. The type follows urgentbroker.ro (also Calin's site): Bricolage Grotesque in bold with very tight tracking for headings, and uppercase IBM Plex Mono labels.

| Font | Token | Used for |
| --- | --- | --- |
| Bricolage Grotesque | `--font` and `--display` | Everything: `h1`, `h2`, `h3`, the slate title and the contact email in weight 700 and sentence case, plus body text, navigation and buttons. It has no italic, so nothing is set in italic. |
| IBM Plex Mono | `--mono` | Small slate-style labels (eyebrows are uppercase, `12px`, `0.02em`): eyebrows, timecode, project years and categories, step numbers and the demo note. |

`h1` and `h2` use line-height `0.95` and letter-spacing `-0.04em`, `h3` uses `-0.03em`, and `h2` is `clamp(40px, 5vw, 84px)`. The hero headline uses `--display-size`, which is `clamp(56px, min(8.6vw, 16dvh), 176px)` with `-0.045em` tracking, and `15vw` on mobile. Headings use `text-wrap: balance`, and paragraphs use line-height `1.6` with `text-wrap: pretty`.

### Logo

`public/logo.svg` is the ROBY.MEDIA wordmark, rebuilt by hand from Calin's PNG (measured letter by letter, not auto-traced). The letters and the bar under them are one even-odd path, so each letter shows white above the bar and is cut out of it below, with a thin gray outline and a soft gray glow. The viewBox keeps the original 600×134 framing with the glow margin. The header shows it, and `src/app/icon.svg` uses its R as the favicon.

### Layout, shape and motion tokens

- **Spacing:** `--gutter` for page margins, `--section` for vertical section spacing, and `--header` for the header height (`88px`, or `80px` on mobile).
- **Shape:** `--radius` (`10px`) for images and cards. Buttons are pills (`999px`).
- **Buttons:** `.button-accent` (tangerine) is the main action. It presses to `scale(0.97)`, and hover styles apply only to fine pointers.
- **Easing:** `--ease-out`, `--ease-in-out` and `--ease-drawer`.

### Earlier directions

These were replaced, so don't bring them back by accident:

- The original charcoal and warm yellow palette (`#141412`, `#f4d34e`) with DM Sans.
- League Gothic in uppercase for headings.
- Instrument Serif headings with Geist and Geist Mono, then Bricolage at weight 400 with the original sizes.
- English copy.
- Section 2 as an edit bay: a monitor, a timeline of sample video projects, a bias light drawn in timecode glyphs and a filter bar.
- A hero footer (intro paragraph, studio reel button and "Explore our work"). The hero is now only the film and the headline.
- A text wordmark with a tangerine play triangle in the header.
- A framed hero photo with a bezier curve drawn behind it.
- A small desktop camera that followed the cursor and the scroll, with invitation bubbles. Removed; don't bring it back.
- AI-generated studio set photos as the hero image. The hero now uses the film strip in `public/hero`.

## Editing

`src/content/site.ts` is the content entry point and holds site copy and navigation. The hero headline is split into `site.hero.headline` (`lead`, `tail` and the `selected` word) so the layout can place each part. Projects live in `projects.ts`, the pieces for the More work wall and `/portofoliu` in `showcase.ts` (images or short muted video loops with a poster, clips in `public/showcase`), service packages in `packages.ts`, process steps in `process.ts`, and shared schemas in `types.ts`, all under `src/content/`. Each project has a `kind` (Site web, Portofoliu de artist, Experiență interactivă…), its live `url`, a one-line `summary`, a `description`, a `role` list and `images`, the first of which is the cover. Screenshots live in `public/work/<slug>-<n>.webp` at 1440×900, captured with headless Chrome past each site's intro screen and cookie banner (decline cookies); re-capture them when a site changes. Remote images go through the Next image optimizer, so a new remote host must be added to `images.remotePatterns` in `next.config.ts`. Packages have stable IDs, titles, descriptions, tags, process steps and optional price/inclusions; edit the catalog without changing components. Use typed content objects. Avoid scattering new copy into components. Show only real work; never add sample or invented projects.

## Behavior

`portfolio.tsx` holds the page shell and mobile navigation, and owns the screenplay popup's open state: the header's "Hai să vorbim" and the Contact section open it through `openScript()`.

`contact.tsx` is section 7 on the blue field: "FADE IN:", "Următoarea scenă e a ta.", a shutter-style "Scrie-ți scena" button, the direct lines (`site.email` is contact@roby.media, `site.phone`), and a blank screenplay page on a desk. Clicking that page opens the popup with the page rising out of the section (a FLIP from its rect). The section stays within one viewport: padding, title and line sizes follow `dvh`, the page is sized from the height left over, and its text scales with it (`cqi`). At 900px and below the page preview is hidden, because stacked it would push the section past one screen.

`screenplay.tsx` is the contact popup, a full-screen native `<dialog>`. It is a screenplay page with blanks: the name becomes the character cue and the subject of the action lines as it is typed, "Ce ai în minte" is a radio group circled in pen, the message is the dialogue, then email and an optional phone. Missing blanks get pen notes in the margin; nothing uses native validation bubbles. "Trage cadrul" runs the shot: the blanks print, autofocus brackets hunt and lock (`roll`), a pre-flash, then the flash (WAAPI on one fixed overlay). At the flash peak the page becomes a developing photograph with a caption (`taken`) beside the end card "Dubla e bună.", and focus moves to it. `SHOT` times the swap and the mailto from the flash's own start, because a separate clock drifted and showed the swap before the flash. Delivery is a mailto draft whose body is the scene in screenplay layout; the site sends nothing, and the copy says the draft opens in the visitor's mail app. Closing after a take resets the page; closing mid-writing keeps it. Reduced motion skips the shot and shows the end card directly. Copy is in `site.screenplay`.

`process.tsx` is section 6, "Cum procedăm?": the title on the left and the four steps from `process.ts` on one line (a swipe carousel at 760px and below, where the line keeps running sideways across the cards), then a "Fără bani în avans" note (`site.process.note`). It has no eyebrow, on purpose. Each step has a line icon (`icon` in `process.ts`, drawn in `ICONS`). The server renders the finished state. With motion allowed and the section off screen at load, JS marks the section `is-armed`, then `is-played` once it is 40% visible, and CSS plays it once, slowly (`--step` per segment, `--i` per step, `--last` for the note): a tangerine segment with a spark at its tip walks the steps, each node pings and its icon draws as the line arrives, the text rises, "Batem palma" claps, and the note comes up last. Behind it is `Projector`: an outlined cinema camera that draws itself, then its film runs, its reels turn, and the lens throws a flickering blue beam with drifting dust (`DUST`, fixed positions) across the steps. On desktop the camera sits bottom left under the title; at 1100px and below it sits top right, mirrored, so the beam falls to the left. The beam's height is half its width so it stays a narrow fan at every size. These loops are the user's explicit exception to "no decorative loops": they run only while the section is on screen (`is-visible`), never with reduced motion, and animate only transform, opacity and the film's small dash. A viewfinder with REC and a timecode was tried and rejected; don't bring it back. Reduced motion and no JS never arm the section. The steps are written for every kind of work (sites, clips, graphics), so they don't repeat the per-service steps in Services. The About section (Unsplash portrait, "Studioul") was replaced by More work; the nav's "Despre" link became "Portofoliu".

`more-work.tsx` is section 5: "Nu ți-ai găsit ideea?" and a "Vezi tot portofoliul" button over a wall of our work. The wall is `src/content/showcase.ts`, dealt into 5 columns (3 on phones) and repeated to fill them; it is `aria-hidden` decoration. The columns drift in opposite directions with a CSS scroll-driven animation (`view-timeline: --more`), so there is no JS per frame; browsers without it, and reduced motion, get a still wall. Video entries are muted loops that play only while the section is on screen and never with reduced motion. `src/app/portofoliu/page.tsx` lists every showcase entry with its title, kind and live link; videos there get controls.

`work.tsx` is section 2, a bold index of real projects on a static blueprint grid (`.work::before`, plain CSS, no JS). Each project is one row: number, title, domain, summary, kind and year. With a mouse, the row under the pointer floats its cover in a browser frame beside the cursor; the preview eases toward the pointer in a `requestAnimationFrame` loop that writes the transform straight to the DOM and stops once it arrives, so hovering never re-renders per move. Touch devices get a small thumbnail in each row instead, and at 760px and below each row becomes a card with its cover on top, in a carousel. A click opens the project in a side panel: a native modal `<dialog>` that slides in from the right, with the summary, a "Vezi site-ul live" link, the screenshots and what we did. Closing it restores page scrolling and focus. There are no filters yet; add them only once the list is long enough to need them.

`services.tsx` is section 3, a call sheet. Each package is a scene with its own short process (`steps` in `packages.ts`, numbered like shots: 1A, 1B, 1C) and a mailto link. Above 1000px with motion allowed, the section pins to the viewport (GSAP ScrollTrigger, scrubbed, snapping to one label per scene) with the heading and slate on the left. The clapper opens, and the whole scene (title, description and all its steps, the `.beat`) comes out of the gap under the raised stick like the macOS genie, then goes back in as the slate claps onto the next scene. `genie()` draws it per scrub update as a translate, a `scaleY` and a funnel-shaped `clip-path` polygon, so nothing runs on its own; the mouth point is computed from `OPEN_ANGLE` and the slate's width, so re-measure it if either changes. `--slate-width` sizes the slate from the height left under the heading, with room above it for the raised stick. Elsewhere, and with reduced motion, the slate is sticky and claps when a new scene reaches mid-screen, using one IntersectionObserver and one short WAAPI animation that a fast scroll won't restart. The slate is decoration and `aria-hidden`, because every scene already carries its own number and title. It is one Codex-generated image cut along its seam into `public/services/slate-board.webp` and `slate-top.webp` (originals in `source-assets/services`), so the parts match. The top stick rotates about the hinge pin (`transform-origin: 2.268% 78.797%`, measured from the image; re-measure if the slate is replaced), and the writing is live HTML over the blank board. At 1000px and below each scene opens with that top stick and claps it instead. The background is static with no JS, in three layers. First, a Codex-generated film burn baked opaque onto `--paper` by `source-assets/services/bake_burn.py` (`leak.webp`, `leak-small.webp`, so no blend mode), which must fade to `--paper` at every edge that lands inside the page. Second, a seamless tile of faint orange stains, blue pools, veins, scratches and dust (`film-wash.webp`, `film-wash-small.webp`, from `make_wash.py` beside it), kept very low opacity and masked out at the section's top and bottom. Third, the sprocket rails (`--perfs`) and grain. To change the orange and blue balance, edit `make_wash.py` and re-run it. Don't add `filter` to the animated slate layers; its shadow is a pseudo-element.

`solutions.tsx` is section 4, one viewport tall above 1000px: heading and the story's steps on the left, a rebuilt copy of the broker CRM on the right. It shows the CRM we built for the broker network behind XBR, Elytra and Urgent Broker (brokercrm.xbr.ro, private, behind a login). The real CRM holds real clients, so never screenshot it for the site; everything shown is invented data from `site.solutions`, labeled as demo data. The server renders the finished state. With motion allowed, the story plays once when the section is 45% visible: React state steps through the five automations every `STEP_MS`, the active step's clip fills on the left, the footer shows "Pasul n/5", and the parts of the screen that step changes get a blue ring while the rest dims (`is-spotlit`, `is-focus`). CSS does all the motion. "Testează-l tu" in the window's lower right swaps the story for `CrmTest`, a small simulated CRM: simulate a request, call, mark interested, upload documents, send to the bank, collect the commission. Each automation it triggers lights its clip and shows in the footer. Its state lives only in the browser and nothing is sent anywhere. The copy only says what the CRM does, never results it hasn't produced.

`carousel.tsx` is the phone layout: at 760px and below every section is small, compact and moves on its own, so a lot of information fits in little space (about 5,400px of page instead of 8,600px), and it reads differently from desktop. The long lists (Work rows, Services scenes, Process steps) become sideways CSS scroll-snap tracks. `CarouselBar` under each track shows "02 / 05" in mono with one segment per card (tapping one scrolls there); it reads the scroll once per frame and is hidden above 760px. With `autoplay` (Work 3800ms, Process 3200ms) the active segment fills, and its `animationend` moves the track to the next card, looping; it runs only while the track is on screen and no dialog is open, and holds for 7s after a touch. Reduced motion kills the animation, so nothing autoplays. Services scenes are swiped by hand, but each scene's "Cum decurge" steps become tabs (number and title) whose texts share one cell and take turns every `SHOT_MS` while the scenes are on screen (`shot` in `services.tsx`; tapping a tab picks it). The Solutions story drops its step list and lead list on phones, and the card shows one event at a time in one slot under the fields (`data-slot`: SMS, summary, dossier, commission). These autoplay loops are the user's explicit exception to "motion plays once", for phones only. A grid column around a track must be `minmax(0, 1fr)`, or the track widens the page. `--section` is 72px on phones and More work is 480px tall.

`fade-content.tsx` (adapted from React Bits, uses GSAP and ScrollTrigger) reveals everything below the hero once, in a drifting mist, as it scrolls into view. Its `as` prop makes it the revealed element itself, so grids and lists keep their structure. Hidden content uses opacity, not visibility, so it stays reachable by keyboard and screen readers; the `<noscript>` rule in `layout.tsx` shows it without JS. Touch devices get a plain fade and reduced motion shows content immediately. Avoid the mist on very large elements, because its SVG filter is costly; the Work rows use `fade`. Call `refreshFades()` after anything that changes page height. Do not use it in the hero, which has its own intro and must paint before hydration.

`hero-film.tsx` renders the full-bleed hero from `site.hero.photo`. On the first load of a session a vector outline of the film draws itself, sprocket holes tick on, the photo sweeps in along the strip and a timecode counts up; `layout.tsx` sets `data-intro="seen"` before first paint on later loads, and the CSS then skips the intro. Base CSS is always the finished state, so removing the animations leaves a complete hero. The photo in `public/hero` is an exact 2x upscale (3344×1882) of the 1672×941 original: Real-ESRGAN along hard edges only and a smooth enlargement elsewhere, because the upscaler turns the film's faint texture into a fingerprint pattern. Next caches optimized images by URL, so clear `.next/**/cache/images` after replacing a photo in place. The outline's coordinates are measured from that original and stay in its 1672×941 space, so an upscale that preserves the framing needs no changes; re-trace them if the composition changes. Scrolling pulls the film along its axis, a tangerine leak follows a fine pointer along the film on a spring that stops when settled, and the grain pauses off-screen. Native dialog dismissal must restore document scrolling and keyboard focus.


## Validation

Run lint, TypeScript and production build after code changes. Verify desktop/mobile layout, the Work hover preview and side panel, keyboard dialog dismissal, navigation, image loading and reduced motion in a browser.

Performance is a requirement: the site must run well on weak devices. Prefer drawing once over animating, stop any loop when it settles, and keep WebGL and per-frame effects out unless nothing cheaper can do the job.

Testing notes: going to the same `#hash` URL doesn't reload the page, so use `location.reload()` or a canvas stays stale. The page scrolls smoothly, so `scrollTo` hasn't arrived when it returns; wait before checking anything scroll-driven. A hidden browser pane slows animation frames to a crawl, so reveals can look frozen in captures. To check reduced motion, run headless Chrome with `--force-prefers-reduced-motion` and load the site inside a sized iframe, because direct captures come out unscrolled and half painted.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
