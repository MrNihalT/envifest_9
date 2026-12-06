import type { Shape, Span } from "./Panels";
import type { Enter } from "./comicMotion";

export type EventLayout = { span: Span; shape: Shape; tilt: number; enter: Enter };

/** Home page cell block: a dominant lead cell, then varied supporting cells. */
export const homeEventLayout: EventLayout[] = [
  { span: { c: 7, r: 6, cs: 1, rs: 1, tc: 12, tr: 5, mc: 6, mr: 5 }, shape: "slant-r", tilt: -.5, enter: "left" },
  { span: { c: 5, r: 4, tc: 6, mc: 6, mr: 4 }, shape: "wedge-t", tilt: .8, enter: "right" },
  { span: { c: 4, r: 4, tc: 6, mc: 3, mr: 5 }, shape: "lean", tilt: -.8, enter: "up" },
  { span: { c: 4, r: 4, tc: 6, mc: 3, mr: 5 }, shape: "kite", tilt: .6, enter: "zoom" },
  { span: { c: 4, r: 4, tc: 6, mc: 6, mr: 4 }, shape: "jag-l", tilt: -.6, enter: "down" },
  { span: { c: 6, r: 4, tc: 12, mc: 6, mr: 4 }, shape: "wedge-b", tilt: .4, enter: "wipe-l" },
];

/** Repeating rhythm for any number of cells (directory results, related files). Rows always total 12 columns. */
const rhythm: EventLayout[] = [
  { span: { c: 7, r: 5, tc: 12, tr: 5, mc: 6, mr: 5 }, shape: "slant-r", tilt: -.5, enter: "left" },
  { span: { c: 5, r: 5, tc: 6, mc: 6, mr: 4 }, shape: "wedge-t", tilt: .7, enter: "right" },
  { span: { c: 4, r: 4, tc: 6, mc: 3, mr: 5 }, shape: "lean", tilt: -.8, enter: "up" },
  { span: { c: 4, r: 4, tc: 6, mc: 3, mr: 5 }, shape: "kite", tilt: .6, enter: "zoom" },
  { span: { c: 4, r: 4, tc: 6, mc: 6, mr: 4 }, shape: "jag-l", tilt: -.6, enter: "down" },
  { span: { c: 6, r: 4, tc: 6, mc: 6, mr: 4 }, shape: "wedge-b", tilt: .4, enter: "wipe-l" },
  { span: { c: 6, r: 4, tc: 6, mc: 6, mr: 4 }, shape: "slant-l", tilt: -.4, enter: "spin" },
];
export const flowLayout = (index: number, count: number): EventLayout => {
  const layout = rhythm[index % rhythm.length];
  // A lone final cell spans the row so the page never ends on a ragged gutter.
  const last = index === count - 1;
  const alone = last && (index % rhythm.length === 0 || index % rhythm.length === 2 || index % rhythm.length === 5);
  return alone ? { ...layout, span: { ...layout.span, c: 12, tc: 12, mc: 6 } } : layout;
};
