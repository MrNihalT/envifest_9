/**
 * Archive photos, sponsors and personnel for the /comic Arkham edition.
 * All three lists are empty until the organizers supply real material. Never add invented
 * names, logos or photographs. In development, labeled placeholders show the layouts.
 */

export type ArchivePhoto = { src: string; alt: string; caption: string; year: string; category: string };
export type Sponsor = { name: string; tier: string; logo: string; url?: string };
export type Person = { name: string; role: string; group: string; photo: string; email?: string; phone?: string; profile?: string };

export const archivePhotos: ArchivePhoto[] = [];
export const sponsors: Sponsor[] = [];
export const personnel: Person[] = [];

/** Layout previews shown only by the dev server. Clearly marked; never shipped as content. */
export const showPlaceholders = import.meta.env.DEV;

export const archivePlaceholders = [
  "Inauguration", "Technical competition", "Coding contest", "Gaming competition", "Workshop",
  "Project exhibition", "Audience moments", "Award ceremony", "Organizing team",
];

export const sponsorTierPlaceholders = ["Title sponsor", "Partner", "Partner", "Partner", "Partner"];

export const personnelGroupPlaceholders = [
  "Head of department", "Faculty coordinator", "Festival coordinator", "Student committee",
  "Technical team", "Creative team", "Event coordinator", "Volunteers",
];
