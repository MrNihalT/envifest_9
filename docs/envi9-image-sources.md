# ENVI 9 image sources

Downloaded 2026-11-30 for the requested local visual redesign. These are third-party character images, not AI-generated or original ENVI artwork. Download availability does not grant a reuse license. Confirm publication rights with the organizers before public release; no deployment was performed.

| Local asset (under public/envi9) | Source page | Image source | Dimensions |
| --- | --- | --- | --- |
| joker-cinema.jpg | https://hdqwalls.com/wallpaper/3840x2400/joker-heath-ledger | https://images.hdqwalls.com/download/joker-heath-ledger-rc-3840x2400.jpg | 3840 × 2400 |
| harley-cinema.jpg | https://wallpaper.mob.org/pc/image/movie-birds_of_prey_and_the_fantabulous_emancipation_of_one_harley_quinn-black_canary-cassandra_cain-dc_comics-dinah_lance-ella_jay_basco-harleen_quinzel-harley_quinn-helena_bertinelli-huntress_dc_comics-jurnee_smollett_bell-margot_robbie-mary_elizabeth_winstead-renee_montoya-rosie_perez-1533146.html | https://wallpaper.forfun.com/fetch/23/231eedf68da332bd96a54eae37abc4a5.jpeg?h=1200&r=0.5 | 600 × 1200 |
| joker-dc.jpg | https://www.dc.com/characters/the-joker | https://static.dc.com/dc/files/default_images/Char_Thumb_Joker_5c4a42b7ef2011.52750480.jpg | 384 × 582 |
| harley-dc.jpg | https://www.dc.com/characters/harley-quinn | https://static.dc.com/dc/files/default_images/Char_Thumb_HarleyQuinn_5c4a3e758122a3.39576701.jpg | 384 × 582 |

The cinema images appear as atmosphere and theme chapter portraits. The official DC illustrations are used at small display sizes on the interactive hero card. Original ENVI identity assets and the requested preview event poster remain in place. Character art is decorative; readable names and descriptions are supplied in HTML.

## Arkham redesign assets (2026-12-02)

| Local asset (under public/envi9) | Origin | Use |
| --- | --- | --- |
| arkham-gate-cinematic.png | Generated in this workspace from the two supplied gate/asylum images as visual references; 1672 × 941 | Non-WebGL/reduced-motion fallback and preview event artwork |
| arkham-asylum-reference.webp | User-supplied `Arkham_Asylum.jpg.webp` | Footer architecture |
| arkham-overlook.webp | User-supplied `1*hflSCgCu3fEjC6gXdLOj6A.webp` | Retained reference asset; not mounted in the current homepage |
| arkham-hall-cinematic.png | Generated in this workspace as an original gothic hall environment | Reduced-motion fallback |
| asylum-storm-sky.png | Generated in this workspace as a sky-only plate with no architecture | Atmospheric background behind the modeled 3D asylum |

The generated gate is a new high-resolution interpretation of the supplied architecture, not a pixel-faithful upscale. The user-supplied Arkham imagery and the movie character portraits remain third-party game/film material. Their publication rights have not been confirmed. Keep this redesign local until the organizers clear those assets or provide licensed replacements.

The active display face is [Anton](https://github.com/google/fonts/blob/main/ofl/anton/METADATA.pb), bundled under its SIL Open Font License, with a small code-native scratch mask for the supplied bold, distressed Joker lettering reference. Labels and body copy use [Special Elite](https://github.com/google/fonts/tree/main/apache/specialelite), bundled under its Apache 2.0 license. License texts are included beside the fonts in `src/envi9/assets/fonts`. Rubik Wet Paint remains an unused historical asset.

The opening journey uses a procedurally modeled Three.js asylum, gate and corridor against a sky-only image plate. Its scroll camera travels through the gate into a modeled hall with arches, flooring, old iron lanterns and candle-ring lights, seven canvas-drawn event posters, and a framed programme listing the seven event names supplied for design review. Hackathon is the larger poster straight ahead; the other six line the left and right walls. Visitors choose a wall or forward view and can open the poster in view by click, keyboard, or the compact event action. Scrolling the left wall now reaches a dedicated programme frame before the separate accessible schedule section. The exterior uses a generated aged-stone material and transparent ivy patches; the side walls inside use a continuous stone surface, with cracks, soot, worn tiles and rubble. The far interior wall has scratches and no ivy. The Joker and Harley paintings near the entrance remain in place. The far wall keeps the “Why so serious?” mural on the left and a painted Batman figure on the right. A mask hangs below the rafters. The Joker cinema portrait remains in a fictional wanted notice on the left outer masonry. The right outer wall has an original theatrical harlequin portrait instead of a second wanted notice. The entrance ENVI plaques and partially hidden lower windows were removed. The supplied logo is retained in the repository and a smaller WebP derivative powers the logo-only loader. The iron gate has modeled flanking masonry, two black arches, vertical grillework and serif ARKHAM ASYLUM lettering; one upper window has cracked glass with a lodged stone. The hall photograph is a reduced-motion fallback. These images are not 3D scans.

`public/envi9/harley-gate-portrait.webp` is an original generated theatrical harlequin portrait made for the right gate wall, using the requested character mood without reproducing the earlier publicity photo. `public/envi9/logo/Logo-fast.webp` is a 900 × 900 optimized derivative of the existing `public/envi9/logo/Logo.png` for the first-load screen; the original logo was not replaced. The logo-only curtain lasts at least 2.5 seconds while the modeled scene and its image textures load behind it; a short timeout releases the site if WebGL or an image fails.

The transparent `joker-wall-mural.png`, `harley-wall-mural.png`, and `joker-drip-graffiti.png` were generated in this workspace on 2026-12-03 from the user's wall-paint visual references. They are original interpretations, not copies of the supplied photographs. The Batman text stencil is drawn at runtime on a transparent canvas texture. The small procedural mask models were removed.

The left corridor mural now uses the user-supplied `src/envi9/assets/joker-playing-card.jpg` (1920 × 1080). The scene renders it as a translucent spray-paint stencil on the existing wall. The Hackathon card uses the supplied portrait directly. Publication rights for the new portrait are unconfirmed.

The two transparent mask props, `floor-mask-clown.png` and `floor-mask-joker.png`, were generated in this workspace on 2026-12-03. The first uses the user's discarded mask photograph as a visual reference and lies on the corridor floor; the second is a distinct worn design hung from the ceiling. The iron-dark ARKHAM ASYLUM lettering uses individually positioned characters on a canvas texture, laid out along the gate's arch.

`public/envi9/asylum-ivy-original.png` and `public/envi9/asylum-aged-stone.png` were generated in this workspace on 2026-12-03 from the user's abandoned-castle references. The ivy is an original transparent decal; the stone is a generated masonry surface. Neither is a scan of the supplied castle images.

The earlier test event poster is no longer displayed by preview event records. The eight organizer-supplied names (Quiz added 2026-12-07) are retained; all other event details are pending and payment stays disabled.

## Hall details (2026-12-03)

The last right-wall frame uses the supplied `src/envi9/assets/joker-harley-archive.jpg` (1080 × 1920), cropped toward the faces. Publication rights for the supplied portrait are unconfirmed. `public/envi9/asylum-archive-duo.jpg` is the earlier generated portrait retained as a reference. The Joker and Harley paintings occupy the first open pillar bays so they can be seen when entering on mobile. The six side event frames follow, with the enlarged Hackathon frame at the end of the hall. Selected wall lanterns are dark and damaged, and procedural dark-red stains mark the corridor floor. The event posters remain readable and unobstructed. A second sound control in the hall exposes the browser's playback state; browsers that suspend audio still require an initial tap or key press to unlock it.

The opening heading uses [Cinzel by Natanael Gama](https://github.com/NDISCOVER/Cinzel). The 700-weight Latin WOFF2 and its SIL Open Font License are bundled in `src/envi9/assets/fonts`.

## Transparent movie cutouts

These downloaded PNGs were inspected and their alpha channels verified (0–255). They are not AI-generated. Preview downloads containing a baked checkerboard were discarded.

| Asset | Source | Dimensions |
| --- | --- | --- |
| `public/envi9/joker-transparent.png` | https://pngimg.com/uploads/joker/joker_PNG16.png (page: https://pngimg.com/image/29230) | 600 × 900 |
| `public/envi9/harley-transparent.png` | https://pngimg.com/uploads/harley_quinn/harley_quinn_PNG19.png (page: https://pngimg.es/download/37043) | 480 × 1026 |

These are retained historical assets and are not mounted in the current opening journey. As with other film artwork, confirm publication rights before public release.

## Original ENVI 9 audio

`public/envi9/wild-card-waltz.mp3` is an original 32-second generated shadow-waltz loop retained in the repository but not used by the current homepage. The uploaded 115-second reference screen recording contains one video stream and **no audio stream**.

The active sound preference starts on by default. `public/envi9/concrete-boots.mp3` is the CC0 [boots on concrete recording by sturmankin](https://freesound.org/people/sturmankin/sounds/272253/); isolated impact windows play as the 3D camera travels through the approach and event wing. Steps are separated by at least 390 ms, and fast scrolling drops excess distance rather than queuing a burst of sounds. The sample is decoded ahead of the first scroll, and one pending stride is held until playback is ready. The control shows “Tap for sound” if the browser still blocks its AudioContext, then shows “Sound on” when audio can play. The gate-opening cue was removed. There is no ambient loop or narration. In the mobile hall, a sideways swipe turns between the left wall, forward view and right wall; vertical swipes retain normal page scrolling through the 3D route. On desktop, Left and Right arrow keys select the matching walls while the hall is in view; the shortcut pauses for dialogs and text editing.

## Event card artwork (2026-12-06)

The six smaller cards in the "Event files" section (`src/envi9/sections/FestivalInfo.tsx`) use images the user placed in `public/envi9/cardImages/` (served at `/cardImages/`). They are third-party character artwork (DC villains; `quinn.jpg` is a painted likeness of a film actor). Their origin and publication rights have not been recorded or confirmed. Confirm rights with the organizers or replace them with licensed or original art before public release.

| File | Card |
| --- | --- |
| `harley.jpg` | Star of ENVI |
| `riddler.jpg` | Escape Room |
| `bane.jpg` | Vibe Coding |
| `quinn.jpg` | Ad / Poster Making |
| `twoface.avif` | Debate |
| `scarecrow.jpg` | UI/UX |

The images are decorative: each card button carries its own accessible name, so the images use empty alt text.

## /comic edition artwork placement (2026-12-06)

The `/comic` route (`src/envi9/comic/asylum`, mapping in `art.ts`) now displays these existing `public/envi9` files as panel backgrounds, cut-outs and event art: `arkham-gate-cinematic.png`, `arkham-hall-cinematic.png`, `arkham-overlook.webp`, `arkham-asylum-reference.webp`, `asylum-storm-sky.png`, `asylum-aged-stone.png`, `asylum-ivy-original.png`, `asylum-archive-duo.jpg`, `door-clown-mask-1/2/3.webp`, `floor-mask-joker.png`, `floor-mask-clown.png`, `joker-cinema.jpg`, `seriousGraffiti.png`, `joker-wall-mural.png`, `joker-transparent.png`, `joker-walking-ink.png`, `joker-flag-scene.png`, `joker-dc.jpg`, `harley-wall-mural.png`, `harlequin-grid.svg`, and all six `cardImages/*`. Publication rights for the third-party character images remain unconfirmed; check them before deploying `/comic` publicly. The hotline panel shows `seriousGraffiti.png` as a pinned photo instead of a character cut-out. Archive photo frames intentionally stay "pending" rather than showing these images as past-edition photographs.

## /comic evidence wall (2026-12-06)

Page 4 of `/comic` (`src/envi9/comic/asylum/Evidence.tsx`, data in `art.ts`) shows all 21 files in `public/envi9/arkhamPin`: 16 as pinned exhibits that open in the photo viewer, plus the wide laughing panel (banner), the Gotham Times front page, the pixel-art police-chase GIF (CCTV panel; replaced by a still skyline under reduced motion), the bay skyline (corkboard backdrop) and the night skyline (bottom of the page background). Exhibit notes are original captions. These are third-party character images with unconfirmed publication rights; check before deploying `/comic` publicly.

## Event posters and Quiz art (2026-12-07)

- `public/envi9/posters/*.svg` (1200×1600) are organizer-supplied event posters. They embed 2.5–11 MB of raster art, so the site loads 900×1200 JPEG renders from `public/envi9/posters/web/` (rendered unchanged from the SVGs). The /comic case-file pages show them as the first panel on the evidence page.
- The full poster is displayed (user request, 2026-12-07). Its lower block shows prize pools, fees, dates, venue, coordinator phone numbers (+91 98765 43210, +91 91234 56789) and a "scan to register & pay" QR. The event records still list these as pending; confirm the poster values and test each QR before publication.
- The posters reuse character artwork (Joker, Harley Quinn, Riddler, Two-Face and others) from the sources above; publication rights are not confirmed.
- `public/envi9/cardImages/constantine.jpg` (2430×5268, Constantine comic illustration, source and rights unconfirmed) is the Quiz card art. `constantine-web.jpg` is a 900 px wide copy used by the site.
