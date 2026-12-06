import { events } from "./events";
import type { Envi9Event } from "./types";
import jokerArtwork from "../assets/joker-playing-card.jpg";

/** Playing-card suit for each event category, shared by the event cards and the event dialog. */
export const categorySuits: Record<Envi9Event["category"], string> = { Build: "♠", Battle: "♥", Create: "♦", Explore: "♣" };

/** Card art from public/envi9/cardImages (served at /cardImages). Focus keeps each face in frame. */
export const cardArt: Record<string, { src: string; focus: string }> = {
  "star-of-envi": { src: "/cardImages/harley.jpg", focus: "50% 38%" },
  "escape-room": { src: "/cardImages/riddler.jpg", focus: "50% 22%" },
  "vibe-coding": { src: "/cardImages/bane.jpg", focus: "48% 30%" },
  "ad-poster-making": { src: "/cardImages/quinn.jpg", focus: "45% 34%" },
  "debate": { src: "/cardImages/twoface.avif", focus: "80% 30%" },
  "ui-ux": { src: "/cardImages/scarecrow.jpg", focus: "50% 42%" },
  "quiz": { src: "/cardImages/constantine-web.jpg", focus: "50% 34%" },
};

/** Art shown in the event dialog: the card image, or the main event's Joker card artwork. */
export const dialogArt = (id: string) => cardArt[id] ?? (id === "hackathon" ? { src: jokerArtwork, focus: "57% 25%" } : null);

/** Two-digit file number in programme order ("01"…). */
export const fileNumber = (id: string) => String((events as Envi9Event[]).findIndex(e => e.id === id) + 1).padStart(2, "0");

/** Full-size original of a poster: /posters/web/quiz.jpg → /posters/quiz-poster.svg. */
export const posterOriginal = (web: string) => web.replace("/posters/web/", "/posters/").replace(/\.jpg$/, "-poster.svg");

/**
 * Optional details an event record may carry once the organizers confirm them (same fields the /comic case files read).
 * Missing values are shown as pending.
 */
export type EventDetails = Envi9Event & Partial<{
  objectives: string[];
  eligibility: string;
  participation: string;
  teamSize: string;
  registrationDeadline: string;
  organizer: string;
  contact: string;
}>;

/** Empty and "TBA" values read as pending rather than as real facts. */
export const known = (value: string | null | undefined) => (!value || !value.trim() || value.trim().toUpperCase() === "TBA" ? null : value);
