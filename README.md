<div align="center">

# ENVI NINE

**Code. Create. Cause a little chaos.**

The Joker & Harley Quinn edition of the annual techfest at<br>
**St. Joseph’s College (Autonomous), Devagiri, Calicut**<br>
Department of Computer Science

React · TypeScript · Vite · Tailwind CSS · GSAP · Motion · Lenis

[Get started](#get-started) · [Project structure](#project-structure) · [Update events](#update-events) · [Deployment](#deployment)

</div>

---

## About

ENVI 9 is a static festival frontend with an interactive comic story shaped around Joker and Harley Quinn: inked black-and-white panels, torn-paper edges, red theatre scenes, and oversized editorial lettering. It brings together the festival programme, a two-day schedule, and event details.

**Current status: design preview.** All 11 event records contain illustrative names, rules, and times. Official dates, venues, fees, contacts, and payment information still need organizer confirmation.

There is no backend, database, login, registration submission, or payment verification. Any enabled UPI panel provides static instructions only; organizers handle registration and reconciliation separately.

## What’s inside

- **Cinematic homepage:** a short, skippable Joker signal intro and six illustrated chapters with a magic trick, character cards, a toy flag revolver, and a final card reveal.
- **Festival programme:** 11 preview events, category filters, event detail dialogs, and Day 1 / Day 2 schedule tabs sharing one data source.
- **Interactive details:** an original opt-in shadow-waltz audio loop, synthesized footsteps and cues, and a small pausable Lego duel. The festival has no navbar or playground games.
- **Motion accessibility:** reduced-motion alternatives, visible keyboard focus, and native modal focus management with page scroll locking.

## Get started

You’ll need Node.js and npm compatible with the locked dependencies. Use the committed `package-lock.json` for reproducible installs.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite, normally **http://localhost:8080**. Vite can select another port if 8080 is occupied.

No API keys or environment variables are required for the current frontend.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with hot reload. |
| `npm run build` | Build the festival into `dist/`. |
| `npm run build:dev` | Build using Vite’s development mode. |
| `npm run preview` | Serve the built site locally; run the build first. |
| `npm run lint` | Run ESLint across the repository, including legacy code. |
| `npx tsc --noEmit -p tsconfig.app.json` | Check application TypeScript separately from the Vite build. |

For changes limited to the current site, lint the relevant files or run `npx eslint src/envi9 src/App.tsx`.

## Project structure

```text
public/envi9/                 Active public assets, served from the URL root
src/
  App.tsx                     Festival page composition
  envi9/
    components/               Intro, scrolling, dialogs, Lego duel
    data/
      events.js               Shared event and schedule records
      types.ts                Envi9Event data contract
    sections/                 Hero, programme, schedule, festival information
    styles/
      theme.css               Base theme and layout
      cinematic.css           Movie imagery and cinematic treatments
      lego-duel.css           Small decorative duel
      story.css               Interactive story chapters
      story-reference.css     Ink-and-paper look from supplied video
  pages/                      Historical ENVI 8 pages
  components/                 Historical/shared components; audit before reuse
  data/events.ts              Historical ENVI 8 programme
  ...
docs/envi9-image-sources.md   Artwork sources and publication-rights notes
AGENTS.md                    Rebuild phases and implementation rules
index.html                   Festival HTML entry
vite.config.ts               Asset directory, alias, server, build entries
vercel.json                  Deployment rewrites
```

The active experience lives in `src/envi9`. ENVI 8 Doomsday sources remain for reference; their dates, fees, contacts, registration links, and simulated registration-success behavior must not be reused as ENVI 9 facts. Some earlier ENVI 9 experiments also remain in source without being mounted.

## Update events

Edit [`src/envi9/data/events.js`](src/envi9/data/events.js). Cards, category filters, detail dialogs, and schedule tabs use this array. The shape is documented in [`src/envi9/data/types.ts`](src/envi9/data/types.ts).

| Field | Expected content |
| --- | --- |
| `id` | Unique, stable event identifier. |
| `title`, `kind` | Display name and event format, such as Ideathon or Debugging. |
| `category` | `Build`, `Battle`, `Create`, or `Explore`. |
| `description`, `rules` | Event summary and an array of rules. |
| `day`, `time` | Day `1` or `2`, and the display time. Keep records in programme order. |
| `venue`, `fee` | Approved display values; use pending labels during review. |
| `poster` | Browser asset path, such as `/eventTemplate.jpg`. |
| `preview` | Keep `true` for illustrative content; this blocks payment instructions. |
| `payment` | Optional object with `qrSrc`, `upiId`, and `payeeName`. |

The preview programme covers ideathon, hackathon, tech quiz, tech debate, vibe coding, debugging, escape room, treasure hunt, UI/UX design, reelmaking, and roborace.

### Payment content

Keep `preview: true` until an event is approved. To display payment instructions, an approved record must also have a nonempty fee, QR path, UPI ID, and payee name. These presence checks do **not** validate the amount or recipient: organizers must verify those details and scan each real QR on a phone.

The dialog can copy a UPI ID, but copying it or viewing a QR never confirms payment or registration. Clipboard access needs HTTPS or a supported localhost context; a copy failure leaves the ID visible for manual selection.

### Images and asset paths

Vite uses `public/envi9` as its public directory. For example:

```text
File: public/envi9/eventTemplate.jpg
URL:  /eventTemplate.jpg
```

Do not use `/public/envi9/...` or `/envi9/...` as browser paths for these files. Most assets in the older `public/` root are outside the active public directory.

The shared test poster is deliberately cropped to hide its printed sample fee, date, contacts, and QR. Replace it with approved event artwork before publication and review the crop in cards and dialogs. Preserve the supplied ENVI identity assets unless a replacement is intentional.

Movie and comic artwork sources are recorded in [`docs/envi9-image-sources.md`](docs/envi9-image-sources.md). Download availability does not grant publication rights; confirm permission or replace the artwork before public release.

## Animation architecture

| Tool | Responsibility |
| --- | --- |
| Lenis (`lenis/react`) | Smooth scrolling on the festival page. |
| GSAP + ScrollTrigger + `@gsap/react` | Hero entrances, parallax, and scroll-driven reveals. |
| Motion (`motion/react`) | React-state transitions, modal presence, flips, and schedule indicators. |
| CSS | Simple hover/focus treatments and static styling. |

`SmoothScrollWrapper` drives Lenis from the GSAP ticker with `autoRaf: false`, keeping smoothing and ScrollTrigger in sync.

Give each animated element one owner. Use transform, opacity, or clip-path rather than tweening layout properties. Scope GSAP work with `useGSAP()` and clean up timers, listeners, and ticker callbacks. Reduced-motion visitors should see readable content without the intro or heavy parallax.

The optional soundtrack is [`public/envi9/wild-card-waltz.mp3`](public/envi9/wild-card-waltz.mp3), an original generated 32-second shadow-waltz loop. The supplied 115-second screen recording has no audio stream, so no soundtrack could be extracted from it. Browser autoplay limits mean visitors must turn sound on.

Legacy `framer-motion` and `@studio-freight/lenis` dependencies remain for older code. New ENVI 9 components use `motion/react` and `lenis/react`. See [`AGENTS.md`](AGENTS.md) for the complete implementation guide.

## Deployment

```bash
npm run build
npm run preview
```

Publish the generated **`dist/`** directory to a static host. Vite produces the festival entry and its assets.

For Vercel, use `npm run build` as the build command and `dist` as the output directory. The fallback rewrite serves the festival page for direct visits.

The current links and asset URLs assume deployment at the domain root. Subdirectory hosting requires coordinated changes to Vite’s base, asset URLs, navigation links, and pathname handling.

### Before publishing

- Replace every illustrative event, timetable entry, venue, fee, and contact with organizer-approved content.
- Verify payment recipients and QR scans; keep payment instructions disabled for unfinished records.
- Review character-art permissions, page metadata, and supplied public files for the final deployment.
- Run build, TypeScript checks, and lint for changed files.
- Check desktop and mobile layouts, image loading, keyboard operation, and reduced motion.
- Test intro skip, story interactions and audio toggle, day tabs, dialog Escape/focus return, and inner dialog scrolling.

## Contributing

Read [`AGENTS.md`](AGENTS.md) before changing the design or animation system. Keep current work inside `src/envi9`, preserve the distinction between confirmed content and previews, and document new asset sources. Include the purpose of a change and the checks performed when handing it off.
