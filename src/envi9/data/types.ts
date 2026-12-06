export interface Envi9Event {
  id: string;
  title: string;
  kind: string;
  category: "Build" | "Battle" | "Create" | "Explore";
  description: string;
  day: 1 | 2 | null;
  time: string;
  venue: string;
  fee: string;
  poster: string;
  /** Organizer event poster (portrait 3:4 JPEG copy in public/envi9/posters/web; original SVG beside it in posters/). */
  eventPoster?: string;
  preview?: boolean;
  rules: string[];
  payment?: {
    qrSrc: string;
    upiId: string;
    payeeName: string;
  };
}
