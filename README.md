# ENVI Nine

The annual techfest of the Department of Computer Science at St. Joseph’s College (Autonomous), Devagiri, Calicut. The ninth edition takes its visual theme from Joker and Harley Quinn.

## Run locally

Install dependencies with `npm ci`, then run `npm run dev`. Run `npm run build` to produce the static site in `dist/`. Use `npm run preview` to inspect the production build.

## Update the programme

`src/envi9/data/events.js` contains 11 Joker-themed preview events. Their names, rules and times are illustrative. The shared `public/envi9/eventTemplate.jpg` is cropped to its artwork area because the printed date, fee, contacts and QR are sample details. Files in `public/envi9` are served from the site root, so this poster is `/eventTemplate.jpg` in the browser.

Replace preview records with approved events in schedule order, using the fields in `src/envi9/data/types.ts`. The event grid, filters and day tabs use this array. Each paid event needs a verified fee and a payment record with the payee name, UPI ID and QR image path; remove `preview: true` only when it is ready to publish.

The event dialog shows preview rules now. For approved paid events it displays static payment instructions and can copy the UPI ID. Organizers handle registration and payment reconciliation separately.

See [AGENTS.md](AGENTS.md) for the design, motion and accessibility requirements.
