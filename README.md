# ENVI 9

The annual techfest of the Department of Computer Science at **St. Joseph’s College (Autonomous), Devagiri, Calicut**. The Joker and Harley Quinn edition takes visitors through a scroll-driven 3D Arkham Asylum to explore the festival programme.

[Run locally](#run-locally) · [Preview on a phone](#preview-on-a-phone) · [Update events](#update-events) · [Deploy](#deploy)

**Design preview.** The current event files are placeholders. Dates, formats, rules, venues, fees, and registration details are pending organizer confirmation.

## Explore the site

| Section | What to try |
| --- | --- |
| `/` | Select the ENVI logo to skip the intro, then scroll through the asylum gates. Use the sound control to toggle footsteps. |
| `/#hall` | Choose **Left wall**, **Ahead**, or **Right wall**. Scroll to move between posters, then select the current event title to open its details. |
| `/#event-files` | Use **Quick register** or **All events** to go straight to all eight event files. |
| `/comic` | Opens the separate ENVI 9 comic experience. |
| `/#schedule` | Switch between **Day 1** and **Day 2**. Confirmed entries will appear here as they’re added. |

The hall controls support keyboard input. Reduced-motion and non-WebGL visitors can use the static experience and open event details directly.

## Run locally

Use Node.js 22 and npm. From the repository root:

```bash
npm ci
npm run dev
```

Open [http://localhost:8080](http://localhost:8080), or use the URL Vite prints if it picks another port. If PowerShell blocks `npm`, use `npm.cmd` in the same commands.

### Preview on a phone

```bash
npm run dev -- --host 0.0.0.0
```

Connect the phone and computer to the same Wi-Fi. Open the **Network** URL printed by Vite on the phone. Add `/#hall` to check the 3D controls or `/#event-files` to check event details directly.

## Update events

Edit [`src/envi9/data/events.js`](src/envi9/data/events.js). The hall posters, event directory, detail dialogs, and schedule share these records. See [`types.ts`](src/envi9/data/types.ts) for the complete record shape.

The preview contains **Hackathon**, **Star of ENVI**, **Escape Room**, **Vibe Coding**, **Ad / Poster Making**, **Debate**, **UI/UX**, and **Quiz**. Keep event IDs stable. The first record is the main poster ahead, and the remaining records alternate between the left and right walls.

- **Programme** — Set `day` to `1` or `2` once assigned. Use `null` while the day is pending. Add the confirmed display time, venue, description, and rules to the same record.
- **Artwork** — Set `poster` to the approved artwork’s browser path. Vite serves `public/envi9` from the URL root, so `public/envi9/eventTemplate.jpg` is available at `/eventTemplate.jpg`.
- **Registration and payment** — Keep `preview: true` during review. Set `preview: false` once the organizer approves the record. To enable the UPI panel, supply the confirmed `fee` and a `payment` object with `qrSrc`, `upiId`, and `payeeName`. Participants pay in their UPI app. Organizers handle registration and reconciliation.

## Project map

| Path | Responsibility |
| --- | --- |
| [`src/App.tsx`](src/App.tsx) | Composes the festival homepage and handles old bookmarks. |
| [`src/envi9/sections/StoryExperience.tsx`](src/envi9/sections/StoryExperience.tsx) | Renders the hero and hall controls. |
| [`src/envi9/components/AsylumScene.tsx`](src/envi9/components/AsylumScene.tsx) | Builds the Three.js scene, gates, posters, and scroll camera. |
| [`src/envi9/sections/Programme.tsx`](src/envi9/sections/Programme.tsx) and [`FestivalInfo.tsx`](src/envi9/sections/FestivalInfo.tsx) | Render the schedule and event directory. |
| [`src/envi9/components/EventQRModal.tsx`](src/envi9/components/EventQRModal.tsx) | Displays event details and approved static UPI instructions. |
| [`src/envi9/styles/`](src/envi9/styles/) and [`public/envi9/`](public/envi9/) | Contain the active styles and public assets. |
| [`docs/envi9-image-sources.md`](docs/envi9-image-sources.md) and [`AGENTS.md`](AGENTS.md) | Record artwork provenance, publication rights, and project conventions. |

React, TypeScript, Vite, and Tailwind CSS provide the frontend. Three.js renders the set, GSAP ScrollTrigger drives its camera, Lenis smooths scrolling, and Motion handles dialog and schedule transitions. The ENVI 8 Doomsday source and assets have been removed. Use `src/envi9` for current festival work.

## Deploy

```bash
npm run build
npm run preview
```

Publish `dist/` to a static host. On Vercel, set the build command to `npm run build` and the output directory to `dist`. The supplied rewrite handles direct visits. Serve the site from the domain root so absolute asset paths resolve.

Before publishing:

- Confirm the programme and verify each enabled UPI QR with a phone.
- Confirm publication rights for the character artwork. See the [artwork source notes](docs/envi9-image-sources.md).
- Run `npx tsc --noEmit -p tsconfig.app.json` and `npx eslint src/envi9 src/App.tsx`.
- Check mobile and desktop layouts, keyboard navigation, reduced motion, and closing event details with Escape.
