# ENVI 9 rebuild guide

## Goal and scope

Rebuild the static frontend for ENVI 9, the techfest of the Department of Computer Science at St. Joseph's College (Autonomous), Devagiri, Calicut. The creative direction is Joker and Harley Quinn. The website presents event details, a two-day schedule, and static UPI payment instructions. There is no backend, database, account system, registration submission, or payment verification.

The active homepage runs ENVI 9. The repository retains the ENVI 8 Doomsday sources for reference. Treat `src/pages`, the old `src/components`, `src/data/events.ts`, old global Doomsday styles, and most root `public` assets as historical reference, not ENVI 9 content. Do not copy ENVI 8 dates, fees, prizes, coordinators, registration links, or claims into the new site without confirmation. In particular, the old `RegistrationModal` simulates a successful registration; never reuse that behavior for ENVI 9.

The old ENVI 8 README and countdown gave different dates. Only organizer-confirmed ENVI 9 dates belong in the programme.

## Source of truth and visual direction

- The supplied references show a near-black base, deep plum photographic overlay, electric magenta linework, and large white ENVI NINE lettering with a restrained white glow. Use these as the palette and contrast reference, not as a literal page layout requirement.
- Suggested tokens to refine against the references: ink `#050205`, plum `#25001D`, magenta `#C00083`, hot pink `#E100A4`, white `#FFFDFE`. A dark red accent may appear in character art; do not let it replace magenta as the main accent.
- Use white for primary type, a small soft white `text-shadow` for headline glow, and magenta for borders, rules, focus accents, and selected states. Keep body copy readable and avoid glowing every line.
- `public/envi9/logoMain.jpeg` and `public/envi9/Logo.png` are existing ENVI 9 assets. Do not overwrite or move them without a reason. Check legibility and permission before deploying character imagery. Use semantic alt text for meaningful imagery.
- Keep a small, contained Lego duel in the bottom-left corner with pause/resume. Both figures navigate to `/arcade/` when tapped. Keep the separate bottom-right playground link to `/arcade/`. No characters cross the page; reduced motion leaves them still. The standalone theme showcase stays unmounted; no navbar.
- Vibe Center contains three local games: Gotham Rush (25-second target game, combo scoring, Harley decoys, pause, Chill speed and keyboard 1–9), portrait memory matching (six pairs, no timer, replay), and Quick Draw (wait for NOW, reaction time, early-tap handling). Default to Gotham Rush. Every timer/listener cleans up on game switch and close; timed games pause/cancel when the browser is hidden. The arcade is a separate HTML page at `/arcade/` with normal page scrolling, no dialog or Lenis wrapper. Home links, browser Back and direct refresh must work. Payment dialogs on the festival retain their own modal accessibility requirements. No payments, accounts or network leaderboard.
- Memory tiles use existing comic, movie and Lego portraits with a 3D flip. The arcade billboard uses transparent Joker and Harley movie cutouts. The skippable intro uses the same transparent cutouts instead of a boxed GIF. The applause GIF remains an opt-in, stoppable reward after Gotham Rush, with a still reduced-motion alternative. Sources are in `docs/envi9-image-sources.md`.
- Treat the Joker and Harley Quinn theme as an art direction for typography, color, graphic shapes, and storytelling. Keep event information, payment instructions, and controls clear.

## Stack and ownership

- Keep React + Vite + TypeScript + Tailwind CSS. The static data source is `src/envi9/data/events.js`, with a documented shape in `src/envi9/data/types.ts`.
- Use `lenis/react` for global smooth scrolling; GSAP + `@gsap/react` + ScrollTrigger for scroll sequences and pinning; `motion/react` for React-state interactions, shared layout transitions, and modal presence.
- Treat [React Bits](https://www.reactbits.dev/) as an optional source of individual components, not a fourth global animation runtime. Copy only a specific TypeScript + Tailwind component when it improves the final design; inspect its source, dependencies, accessibility, reduced-motion behavior, and animation loop before adapting it to `src/envi9`. Do not install or copy a collection speculatively.
- Each animation has one owner. GSAP owns hero and scroll timelines. Motion owns event modal and schedule tab transitions. CSS owns simple hover/focus transitions. Do not animate the same transform on an element from two systems.
- Animate `transform`, `opacity`, or `clip-path` only. Do not tween layout properties (`top`, `left`, `width`, `height`, `margin`, `padding`). Set static layout in CSS; use transforms for movement.
- All GSAP timelines and ScrollTriggers created by ENVI 9 components belong inside `useGSAP()` with a container ref and cleanup. Set `revertOnUpdate` when reactive inputs change. Any callbacks that create GSAP animations later must use `contextSafe()` or be explicitly cleaned up.
- The legacy site still depends on `framer-motion` and `@studio-freight/lenis`; avoid using them in new ENVI 9 code. Remove duplicate/obsolete packages only when the ENVI 8 code that needs them is retired.

## Animation selection for this site

The long animation catalog supplied for this project is a menu, not a checklist. Give each section one dominant motion idea. Motion should help visitors discover information or understand a state change; the page must remain readable and operable when motion is reduced or unavailable.

| Site use | Effects from the catalog | Owner and implementation |
| --- | --- | --- |
| Hero entrance | Kinetic typography, word-by-word/text reveal, staggered fade or slide up, restrained image mask reveal | One GSAP timeline scoped with `useGSAP()`. Split text accessibly, preserve the unsplit heading for assistive technology, and avoid perpetual text scrambling. |
| Hero depth | Parallax scrolling, scroll fade, scroll zoom, floating foreground shapes | GSAP ScrollTrigger on transform/opacity; use a few layers with distinct speeds. Disable parallax under reduced motion and on constrained devices if it harms readability. |
| Story section | Sticky scroll, horizontal scroll, section transitions, optional card stacking and scroll progress | GSAP ScrollTrigger pin/scrub on desktop only; preserve a vertical document flow on mobile and under reduced motion. Use a transform-scaled progress indicator if it helps orientation. |
| Events grid | Scroll reveal, staggered fade, slide up, card lift, subtle tilt/glow | GSAP `ScrollTrigger.batch` for entrance; CSS transform/opacity for simple hover/focus. Fade a pre-rendered glow layer with opacity instead of tweening `box-shadow`. Use Motion only if tilt needs pointer-driven spring behavior. |
| Event details | Image reveal or mask reveal, optional rules disclosure | Prefer a static poster with one entrance reveal. Keep rules visible by default; if a disclosure is needed, use semantic `<details>` and let layout change instantly rather than animating height. |
| QR payment modal | Fade/scale in and out, button press, copy confirmation | Motion `AnimatePresence` and spring feedback. Focus trap, Escape, return focus, `data-lenis-prevent`, and scroll lock are required. Never animate a fake payment-success state. |
| Two-day schedule | Sliding tabs, active tab indicator, directional/staggered list fade | Motion `layoutId` for the pill and short opacity/transform transitions for entries. Use accessible tabs and keep the selected day clear without animation. |
| Section links | Button press, underline, anchor scrolling | Keep the hero links to events, schedule and theme keyboard accessible. No site navbar is mounted. |
| Small feedback | Focus cue, toggle/checkbox state if such controls exist, error highlight | CSS or Motion on the owning control, using transform/opacity for motion and an instant visible color/outline state. Add only when the actual page has the control. |

Optional visual accents: use one React Bits text, card, or background component only after comparing it with the handcrafted hero and checking its bundle/animation cost. A subtle glow is enough for white headlines; avoid simultaneous particles, spotlight cursors, shimmers, and continuous marquees across the page.

Do not add the other catalog libraries for this rebuild: React Spring, AutoAnimate, Anime.js, React Transition Group, React Move, ScrollReveal, AOS, Aceternity UI, Magic UI, Motion Primitives, and Animate UI duplicate the chosen owners. Lottie, Rive, and React Three Fiber need a specific approved illustration or 3D asset before they have a role; Remotion is a video creation tool, not needed in the site runtime. Reconsider one only for a concrete design requirement that the core stack cannot meet cleanly.

Skip the catalog's effects that do not serve this static fest site: add-to-cart, product rotation, pull-to-refresh, drag-to-reorder, OTP and multistep form animations, fake loading percentage, continuous 360°/cube rotation, particle explosions, gooey/liquid/displacement effects, and routine full-screen preloaders. The organizer explicitly requested one Joker-themed first-load intro: keep it short, skippable, and absent under reduced motion. Its transparent Joker and Harley composition replaces the earlier loading cards and boxed GIF; the homepage playing card flips on tap or keyboard activation. Avoid scroll snap that takes control away from visitors. Use static color changes or section surfaces instead of animating background color; use `scaleX`/`scaleY` for a fill effect instead of animating width/height. Use a simple clip-path reveal for line artwork and profile mask repaints on mobile.

Before adding an effect, check its purpose, keyboard path, reduced-motion state, mobile cost, cleanup, and whether it competes with another animation in the viewport. Test quick repeat interactions, reverse scrolling, resizing during a pin, and opening/closing the payment modal while the page is moving.

## Current handoff

The homepage runs the ENVI 9 hero, playground invitation, events, schedule and festival information. The old theme chapters and full-screen Lego duel are retained in source but not mounted; a new compact interactive duel is mounted. The ENVI 9 static directory is `public/envi9`, which Vite serves at the site root (`public/envi9/eventTemplate.jpg` is `/eventTemplate.jpg` in the browser). The event grid, both day tabs and detail dialog use the records in `src/envi9/data/events.js`. It currently contains 11 explicitly marked preview events requested for design review. Their names, formats, rules and times are illustrative. The poster is shown as a cropped test image because its printed fee, date, contacts and QR are sample data. Do not display that lower area as real event information.

The first-load Joker intro is a transparent movie-character composition with ghosted laughter typography. Visitors can skip. The homepage card flips between official Joker and Harley comic portraits using a keyboard-accessible button. Film portraits give the hero and footer a cinematic treatment; styles live in `src/envi9/styles/cinematic.css`. Source URLs and publication-rights status are recorded in `docs/envi9-image-sources.md`. It releases the page after the artwork and fonts are ready, with a firm timeout; reduced-motion visitors see the page directly.

Replace preview records with organizer-approved content before publication. Supply verified fees, QR image paths, UPI IDs and payee names before enabling any paid event. The `preview` flag keeps payment actions disabled even if sample payment data appears accidentally.

The local build is ready for organizer review. Confirm the programme and payment details, check each real QR on a phone and review the final content before publication.

## Phase 0 — audit and content inventory

1. Map the existing routes, components, assets, and data. Identify ENVI 8 only pieces and anything reusable without Doomsday styling.
2. Collect confirmed ENVI 9 event names, descriptions, rules, fees, dates, venues, day/time, coordinators, QR image per paid event, payee name, and UPI ID. Record missing fields as pending; do not invent them.
3. Decide final page sections and mobile content order. Capture desktop and mobile visual references before replacing the live route.

**Exit:** a content inventory separates confirmed ENVI 9 facts from placeholders and historical ENVI 8 facts.

## Phase 1 — foundation and reusable modules

1. Create the isolated `src/envi9` structure for `components`, `data`, `styles`, and later `sections`.
2. Add `SmoothScrollWrapper`: `<ReactLenis root options={{ autoRaf: false, lerp: 0.08, smoothWheel: true }}>` in normal motion. Drive `lenis.raf(time * 1000)` from `gsap.ticker`, subscribe `lenis.on('scroll', ScrollTrigger.update)`, use `gsap.ticker.lagSmoothing(0)`, and remove ticker/listeners on unmount. Intercept in-page anchor links and call `lenis.scrollTo('#section')`.
3. Add `ParallaxLayer` with `data-speed`, a container-scoped `useGSAP()` ScrollTrigger, and no movement under reduced motion.
4. Add `EventQRModal` accepting a static event record with fee, rules, QR source, and UPI ID; use `AnimatePresence`, copy feedback, focus management, Escape and backdrop close, body/Lenis scroll lock, and `data-lenis-prevent` on its scrollable content.
5. Keep ENVI 8 routes available until the ENVI 9 page is ready to replace them. Do not mount a second Lenis loop beside the existing `useSmoothScroll` hook; remove that hook when switching the app to `SmoothScrollWrapper`.

**Exit:** the new modules pass targeted lint and compile checks and can be composed without touching ENVI 8 content.

## Phase 2 — page composition and hero

1. Build the ENVI 9 page shell and direct section links; integrate `SmoothScrollWrapper` exactly once at the app boundary. The user later requested removal of the navbar.
2. Build `HeroSection` with a GSAP word/line typography entrance, one restrained image reveal, and distinct background, middle, and foreground parallax speeds. Keep the hero readable if imagery fails.
3. Add the college/department identity, fest introduction, and clear links to events and schedule. Use confirmed date and venue only when supplied.
4. Add a reduced-motion version that renders all content visibly without parallax or entrance reveals.

**Exit:** the hero works on narrow phones and desktop; no duplicate RAF or stale triggers after route changes/HMR.

## Phase 3 — narrative showcase

1. Build `ThemeShowcase` as a pinned horizontal or chapter sequence with `pin: true` and `scrub: 1` on supported desktop layouts.
2. Add a small scroll progress cue only if the pinned sequence needs orientation; animate its transform, not its width.
3. Provide a normal vertical reading flow on small screens and reduced-motion devices. Never trap users in a long pin just to reach events.
4. Refresh ScrollTrigger after images/fonts affect measured geometry and clean up triggers on unmount.

**Exit:** every chapter remains accessible by scrolling and keyboard; no horizontal overflow or overlapping sections.

## Phase 4 — events and payment information

1. Replace the labeled preview records in `events.js` with confirmed ENVI 9 content. Use stable event IDs and a single source for cards, detail views, and schedule references.
2. Build `EventsSection` with `ScrollTrigger.batch` reveals and subtle transform-based hover effects. Use visible default states under reduced motion.
3. Wire “Register / Pay” to `EventQRModal` only when valid payment details exist. Show fee, rules, payee, QR, and Copy UPI ID clearly.
4. State that payment is completed in the participant's UPI app and that the static site cannot verify it. Do not display “registration confirmed” or “payment successful” based solely on opening/copying a QR.

**Exit:** every fee and QR matches the approved event record; modal keyboard, touch scrolling, focus return, and copy feedback work.

## Phase 5 — schedule, polish, and release

1. Build `ScheduleTimeline` with Day 1 / Day 2 tabs, a Motion `layoutId` indicator, and staggered list transitions. Show real dates only once confirmed.
2. Add contact/venue/footer information from approved content, responsive imagery, and concise animation on mobile.
3. Verify keyboard navigation, visible focus, contrast, reduced motion, broken images, link targets, and QR readability on an actual phone.
4. Run build/lint and inspect the final desktop/mobile pages. Remove the ENVI 8 route/content/assets from the shipped experience only after ENVI 9 is complete and checked.

**Exit:** static deployment contains only current ENVI 9 claims and works without any server API.

## Required checks for each phase

- Run `npm run build`; run targeted lint for touched files. Fix new errors in touched code.
- Test normal motion and `prefers-reduced-motion: reduce`. Hidden or offscreen animation start states must become visible under reduced motion.
- Verify focus order, Escape behavior, scroll lock, and inner modal scrolling after modal work.
- Keep the page functional when animation JavaScript fails: content remains present in the DOM and readable.

## Standalone arcade routing

Vite builds both `index.html` and `arcade/index.html`. App selects the arcade by `/arcade` pathname; festival entry points use real links to `/arcade/`. The legacy ENVI 8 `/arcade` redirect has been removed. Vercel maps `/arcade/:path*` to `/arcade/index.html` before the festival fallback. Game timers clean up on navigation. The arcade uses `arcade-page.css` for its full-page layout and retains movie references.
