/**
 * Editable facts for the /comic Arkham edition. Only organizer-confirmed values belong here.
 * `null` means pending: the page shows a labeled placeholder and never invents a value.
 */
export const siteConfig = {
  festivalName: "ENVI 9",
  edition: "9",
  collegeName: "St. Joseph’s College (Autonomous)",
  departmentName: "Department of Computer Science",
  campus: "Devagiri",
  city: "Kozhikode (Calicut)",
  district: "Kozhikode",
  state: "Kerala",
  country: "India",
  postalCode: null as string | null,
  /** ISO 8601 date-time with offset, for example "2027-01-20T09:30:00+05:30". Drives the countdown. */
  eventStart: null as string | null,
  /** Human-readable dates and time, shown once confirmed. */
  eventDates: null as string | null,
  eventTime: null as string | null,
  festivalDays: 2,
  /** Set to a real registration page to show REGISTER actions. */
  registrationUrl: null as string | null,
  /** Endpoint that accepts a JSON POST { name, email, phone, subject, message }. Never put secrets here. */
  contactEndpoint: null as string | null,
  /** Search text for the map and directions. Matches the venue already linked from the main site. */
  mapQuery: "St. Joseph's College Devagiri Calicut",
  parking: null as string | null,
  entryInstructions: null as string | null,
  directions: null as string | null,
  /** Organizer-replaceable intro transmission. */
  introDialogue: [
    "Well, well, well…",
    "You’ve finally arrived.",
    "The doors are unlocked.",
    "The experiments are ready.",
    "The games are about to begin.",
    "Welcome to the asylum.",
  ],
};

export type ContactBlock = { label: string; value: string | null; kind: "email" | "phone" | "url" | "text"; placeholder: string };

export const contactBlocks: ContactBlock[] = [
  { label: "General enquiries", value: null, kind: "email", placeholder: "[OFFICIAL EMAIL]" },
  { label: "Registration support", value: null, kind: "phone", placeholder: "[CONTACT NUMBER]" },
  { label: "Technical support", value: null, kind: "email", placeholder: "[TECH SUPPORT EMAIL]" },
  { label: "Faculty coordinator", value: null, kind: "text", placeholder: "[FACULTY COORDINATOR]" },
  { label: "Student coordinator", value: null, kind: "text", placeholder: "[STUDENT COORDINATOR]" },
];

/** Social profiles. Empty until real links are supplied; the footer shows none rather than dead links. */
export const socialLinks: { label: string; href: string }[] = [];

const query = encodeURIComponent(siteConfig.mapQuery);
export const mapEmbedUrl = `https://maps.google.com/maps?q=${query}&z=16&output=embed`;
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${query}`;
