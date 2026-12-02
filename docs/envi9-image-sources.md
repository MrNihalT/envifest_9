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
| arkham-overlook.webp | User-supplied `1*hflSCgCu3fEjC6gXdLOj6A.webp` | Character file and environment section |
| arkham-hall-cinematic.png | Generated in this workspace as an original gothic hall environment | Reduced-motion fallback |
| asylum-storm-sky.png | Generated in this workspace as a sky-only plate with no architecture | Atmospheric background behind the modeled 3D asylum |

The generated gate is a new high-resolution interpretation of the supplied architecture, not a pixel-faithful upscale. The user-supplied Arkham imagery and the movie character portraits remain third-party game/film material. Their publication rights have not been confirmed. Keep this redesign local until the organizers clear those assets or provide licensed replacements.

The opening journey uses an opaque, procedurally modeled Three.js asylum, gate and corridor against a sky-only image plate. Its scroll camera travels through the gate into a modeled hall with stone walls, arches, floor, ceiling, lighting, and eleven canvas-drawn event posters. Visitors can turn left or right, move among three arches, and click a wall poster or accessible event button to open details. The hall photograph is no longer layered behind the 3D scene; it remains a reduced-motion fallback. These images are not 3D scans.

The earlier test event poster is no longer displayed by preview event records. All eleven records remain illustrative and payment stays disabled.

## Transparent movie cutouts

These downloaded PNGs were inspected and their alpha channels verified (0–255). They are not AI-generated. Preview downloads containing a baked checkerboard were discarded.

| Asset | Source | Dimensions |
| --- | --- | --- |
| `public/envi9/joker-transparent.png` | https://pngimg.com/uploads/joker/joker_PNG16.png (page: https://pngimg.com/image/29230) | 600 × 900 |
| `public/envi9/harley-transparent.png` | https://pngimg.com/uploads/harley_quinn/harley_quinn_PNG19.png (page: https://pngimg.es/download/37043) | 480 × 1026 |

Used within their native resolution as transparent character compositions in the loader and story chapters. As with other film artwork, confirm publication rights before public release.

## Original ENVI 9 audio

`public/envi9/wild-card-waltz.mp3` is an original 32-second generated shadow-waltz loop produced in this workspace. It uses synthesized bells, bowed tones, bass, a brush pulse and a small diffuse echo. The uploaded 115-second reference screen recording contains one video stream and **no audio stream**, so no reference soundtrack was copied or extracted. Site audio starts only after a visitor enables it. Walking, card, magic and flag cues are synthesized in `src/envi9/components/StorySound.tsx`; optional narration uses original ENVI 9 text and the visitor's browser speech voice.
