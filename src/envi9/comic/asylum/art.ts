/** Artwork from public/envi9 used on the /comic edition. Rights status: docs/envi9-image-sources.md. */
export type Art = { src: string; pos: string };

export const eventArt: Record<string, Art> = {
  hackathon: { src: "/joker-wall-mural.png", pos: "50% 28%" },
  "star-of-envi": { src: "/cardImages/harley.jpg", pos: "50% 38%" },
  "escape-room": { src: "/cardImages/riddler.jpg", pos: "50% 22%" },
  "vibe-coding": { src: "/cardImages/bane.jpg", pos: "48% 30%" },
  "ad-poster-making": { src: "/cardImages/quinn.jpg", pos: "45% 34%" },
  debate: { src: "/cardImages/twoface.avif", pos: "80% 30%" },
  "ui-ux": { src: "/cardImages/scarecrow.jpg", pos: "50% 42%" },
  quiz: { src: "/cardImages/constantine-web.jpg", pos: "50% 34%" },
};

/**
 * Organizer posters (public/envi9/posters/*.svg, 1200×1600). The site uses 900×1200 JPEG copies in posters/web
 * because the SVGs embed 2.5–11 MB of raster art. They are shown whole on the case-file evidence page.
 */
export const eventPoster: Record<string, string> = {
  hackathon: "/posters/web/hackathon.jpg",
  "star-of-envi": "/posters/web/star-of-envi.jpg",
  "escape-room": "/posters/web/escape-room.jpg",
  "vibe-coding": "/posters/web/vibe-coding.jpg",
  "ad-poster-making": "/posters/web/ad-poster-making.jpg",
  debate: "/posters/web/debate.jpg",
  "ui-ux": "/posters/web/ui-ux-design.jpg",
  quiz: "/posters/web/quiz.jpg",
};

/** The organizers' original vector posters, opened full size from the poster viewer. */
export const posterOriginal = (web: string) => web.replace("/posters/web/", "/posters/").replace(/\.jpg$/, "-poster.svg");

export const statArt = ["/door-clown-mask-1.webp", "/door-clown-mask-2.webp", "/door-clown-mask-3.webp", "/floor-mask-joker.png"];

/* Evidence wall (public/envi9/arkhamPin). Notes are original captions; alt text describes each image. */
const pin = (file: string) => `/arkhamPin/${file}`;
export type EvidencePin = { src: string; code: string; note: string; alt: string; ratio: string };

export const evidencePins: EvidencePin[] = [
  { src: pin("6e8303966381ad3cb7148aab99b2fe5f.jpg"), code: "01", ratio: "1440 / 2569", note: "Prime suspect. Still laughing.", alt: "Comic illustration of the Joker laughing wildly, green hair and purple collar" },
  { src: pin("0bff5e1d739f7beaa94b6aa55e924e7c.jpg"), code: "02", ratio: "640 / 804", note: "The city sign, lit at midnight.", alt: "A tall tower with a glowing neon Gotham sign under a stormy sky" },
  { src: pin("6a5fd710816d627c37936abc40f519c6.jpg"), code: "03", ratio: "790 / 1200", note: "Left a riddle at every door.", alt: "Painted figure in a green suit and hat covering his face, a red question mark above" },
  { src: pin("5a9437655d71a22168aa1ca837fc6b47.jpg"), code: "04", ratio: "626 / 351", note: "Last seen near the manor in the fog.", alt: "A gothic mansion half hidden in mist behind bare trees" },
  { src: pin("aef1f6085a35f0672f5d581abbb7b1fb.jpg"), code: "05", ratio: "768 / 1200", note: "Two sides to every story.", alt: "Pop-art portrait of Two-Face, one half calm, one half scarred" },
  { src: pin("5d62141798a8e2bf3171e97a97822018.jpg"), code: "06", ratio: "661 / 960", note: "Umbrella, top hat, no alibi.", alt: "Comic illustration of the Penguin in a fur coat and top hat beside barbed wire" },
  { src: pin("60a8baed01d6bdfe18e0b601d0d30656.jpg"), code: "07", ratio: "1024 / 634", note: "The front gate. Unlocked.", alt: "Black-and-white photo of the Arkham Asylum entrance sign" },
  { src: pin("a5ec786205f78e42b975d0bf1c5e19ca.jpg"), code: "08", ratio: "900 / 1366", note: "Broke out of Block C.", alt: "Comic illustration of Bane standing over rubble in the city" },
  { src: pin("2b81b8ac750b8035bb7d7b0206810666.jpg"), code: "09", ratio: "736 / 1308", note: "The one in the red helmet.", alt: "Close-up of a red helmet with white eye slits against black" },
  { src: pin("67de6b2160578913123fe5158a73ed08.jpg"), code: "10", ratio: "696 / 1177", note: "Heads or tails?", alt: "Two-Face in a white suit flipping a giant coin" },
  { src: pin("cf970494bd582b1de42a6a5b20cab946.jpg"), code: "11", ratio: "1 / 1", note: "Smile for the camera.", alt: "Black-and-white painting of the Joker pulling his scarred grin wide" },
  { src: pin("91cdea15909852d260ed66ffb2faf109.jpg"), code: "12", ratio: "1280 / 591", note: "Rooftops, east district.", alt: "Monochrome panorama of old city rooftops and towers" },
  { src: pin("be47cff5b788e035b3bdbb3789f659b2.jpg"), code: "13", ratio: "720 / 1280", note: "Ink-blot mask. Says nothing.", alt: "Comic illustration of a man in a fedora and trench coat with an ink-blot mask" },
  { src: pin("608196c11a367938fa092fde9b0261aa.webp"), code: "14", ratio: "720 / 1680", note: "Seen walking out of the red fog.", alt: "A huge masked figure emerging from red smoke" },
  { src: pin("c29ed2bc1ffd92a390ba11373c45dc4f.jpg"), code: "15", ratio: "1079 / 1316", note: "The boss upstairs.", alt: "Illustration of a crime boss seated in an armchair, large red eyes behind him" },
  { src: pin("f134b1b8dad08a2c88301d36eb0949ab.jpg"), code: "16", ratio: "735 / 1122", note: "Issue zero. Found in his cell.", alt: "Retro comic cover with the Joker grinning and the words Welcome to a world without rules" },
];

export const evidenceBanner: Art = { src: pin("107eb52684123b00ac25fffc4f03d779.png"), pos: "55% 50%" };
export const evidenceNewspaper = { src: pin("de61fcd716f6711aa80d1349877aa84f.jpg"), alt: "Newspaper front page from The Gotham Times reading Batfreak belongs in Arkham" };
export const evidenceCctv = { src: pin("c6c1a2b60e0f3c29f758c294b56fe2c1.gif"), still: pin("a62aeca80772e5e595605080cbd5c0c7.jpg"), alt: "Pixel-art security footage of a police car chase at night" };
export const evidenceSkyline = pin("961c515b4ae6b54ac40f4312340611a4.png");
