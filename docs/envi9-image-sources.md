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

The display face is [Rubik Wet Paint](https://github.com/google/fonts/blob/main/ofl/rubikwetpaint/METADATA.pb), bundled under its SIL Open Font License, to echo the supplied painted lettering reference. Labels and body copy use [Special Elite](https://github.com/google/fonts/tree/main/apache/specialelite), bundled under its Apache 2.0 license. Both license texts are included beside the fonts in `src/envi9/assets/fonts`.

The opening journey uses an opaque, procedurally modeled Three.js asylum, gate and corridor against a sky-only image plate. Its scroll camera travels through the gate into a modeled hall with stone walls, arches, floor, ceiling, lighting, and eleven canvas-drawn event posters. Visitors choose the left wall, right wall, or forward view; scrolling advances through the selected wall's posters and then continues to the programme. One compact event action matches the poster in view. Clicking a poster or activating the focused canvas with Enter opens its details. The interior uses original procedural plaster and tile textures, brass trim, wall panelling, benches and warm lanterns. Transparent Joker and Harley murals and painted Joker/Batman lettering occupy the plaster around the posters. The cinema portrait appears only as a fictional $1,000,000 wanted notice mounted on the outer masonry. Canvas-drawn graffiti and Harley diamonds mark the other exterior bays. The gate has modeled flanking masonry and ARKHAM ASYLUM lettering. The doorway text overlay and separate personnel records page were removed. The hall photograph is no longer layered behind the 3D scene; it remains a reduced-motion fallback. These images are not 3D scans.

The transparent `joker-wall-mural.png`, `harley-wall-mural.png`, and `joker-drip-graffiti.png` were generated in this workspace on 2026-12-03 from the user's wall-paint visual references. They are original interpretations, not copies of the supplied photographs. The Batman text stencil is drawn at runtime on a transparent canvas texture. The small procedural mask models were removed.

The two transparent floor props, `floor-mask-clown.png` and `floor-mask-joker.png`, were generated in this workspace on 2026-12-03. The first uses the user's discarded mask photograph as a visual reference; the second is a distinct worn design. They lie on the modeled corridor floor beside the walking route. The iron-dark ARKHAM ASYLUM lettering uses individually positioned characters on a canvas texture, laid out along the gate's arch.

The earlier test event poster is no longer displayed by preview event records. All eleven records remain illustrative and payment stays disabled.

## Transparent movie cutouts

These downloaded PNGs were inspected and their alpha channels verified (0–255). They are not AI-generated. Preview downloads containing a baked checkerboard were discarded.

| Asset | Source | Dimensions |
| --- | --- | --- |
| `public/envi9/joker-transparent.png` | https://pngimg.com/uploads/joker/joker_PNG16.png (page: https://pngimg.com/image/29230) | 600 × 900 |
| `public/envi9/harley-transparent.png` | https://pngimg.com/uploads/harley_quinn/harley_quinn_PNG19.png (page: https://pngimg.es/download/37043) | 480 × 1026 |

These are retained historical assets and are not mounted in the current opening journey. As with other film artwork, confirm publication rights before public release.

## Original ENVI 9 audio

`public/envi9/wild-card-waltz.mp3` is an original 32-second generated shadow-waltz loop retained in the repository but not used by the current homepage. The uploaded 115-second reference screen recording contains one video stream and **no audio stream**.

The active sound control starts on by default. `public/envi9/concrete-boots.mp3` is the CC0 [boots on concrete recording by sturmankin](https://freesound.org/people/sturmankin/sounds/272253/); isolated impact windows play as the 3D camera travels through the approach and event wing. Steps are separated by at least 390 ms, and fast scrolling drops excess distance rather than queuing a burst of sounds. The sample is decoded ahead of the first scroll. `public/envi9/metal-gate.mp3` is the CC0 [wrought-iron cemetery gate by celadon_noise](https://freesound.org/people/celadon_noise/sounds/399448/), played once when the modeled gate leaves start opening. Both are bundled preview encodings from their source pages. Browser audio begins after the visitor's first gesture where autoplay rules require it. There is no ambient loop or narration.
