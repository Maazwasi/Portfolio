export const TRAIN_ANCHORS = [
  "hero",
  "departed",
  "d1",
  "d1in",
  "d1ps",
  "d1out",
  "d2",
  "d2in",
  "d2ps",
  "d2out",
  "d3",
  "d3in",
  "d3ps",
  "d3out",
] as const;

export type TrainAnchorId = (typeof TRAIN_ANCHORS)[number];

export interface CameraKeyframe {
  id: TrainAnchorId;
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
}

export const CAR_CENTERS = [-18, -42, -66] as const;

export const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Hero / Bridge Overview: Steam Locomotive + Stone Viaduct + Hogwarts Castle + Full River & Boat + Dementors
  { id: "hero", pos: [17.5, 5.6, 21.0], look: [-24, -2.2, -10], fov: 44 },
  // Departed: sweeping along the viaduct bridge showing Castle skyline, River & Boat below
  { id: "departed", pos: [-4.5, 4.8, 17.5], look: [-28, -2.0, -12], fov: 46 },

  // Car 01: About Me
  { id: "d1", pos: [-14.2, 2.65, 7.6], look: [-18, 2.5, 0], fov: 40 },
  { id: "d1in", pos: [-18, 2.55, 2.15], look: [-18.3, 2.45, -8], fov: 64 },
  { id: "d1ps", pos: [-18.35, 2.55, 1.85], look: [-18.6, 2.48, -8], fov: 62 },
  { id: "d1out", pos: [-24.5, 3.8, 10.5], look: [-34, 0.8, -8], fov: 45 },

  // Car 02: My Projects
  { id: "d2", pos: [-38.2, 2.65, 7.6], look: [-42, 2.5, 0], fov: 40 },
  { id: "d2in", pos: [-42, 2.55, 2.15], look: [-42.3, 2.45, -8], fov: 64 },
  { id: "d2ps", pos: [-42.35, 2.55, 1.85], look: [-42.6, 2.48, -8], fov: 62 },
  { id: "d2out", pos: [-48.5, 3.8, 10.5], look: [-56, 0.8, -8], fov: 45 },

  // Car 03: Contact Us
  { id: "d3", pos: [-62.2, 2.65, 7.6], look: [-66, 2.5, 0], fov: 40 },
  { id: "d3in", pos: [-66, 2.55, 2.15], look: [-66.3, 2.45, -8], fov: 64 },
  { id: "d3ps", pos: [-66.35, 2.55, 1.85], look: [-66.6, 2.48, -8], fov: 62 },
  { id: "d3out", pos: [-80, 5.8, 20.5], look: [-32, -0.5, -14], fov: 44 },
];

export const ANCHOR_INDEX: Record<TrainAnchorId, number> = Object.fromEntries(
  TRAIN_ANCHORS.map((id, index) => [id, index]),
) as Record<TrainAnchorId, number>;

export function computeDoorAmount(u: number, carIndex: 0 | 1 | 2): number {
  const startIdx = ANCHOR_INDEX[`d${carIndex + 1}` as TrainAnchorId];
  const inIdx = ANCHOR_INDEX[`d${carIndex + 1}in` as TrainAnchorId];
  const psIdx = ANCHOR_INDEX[`d${carIndex + 1}ps` as TrainAnchorId];
  const outIdx = ANCHOR_INDEX[`d${carIndex + 1}out` as TrainAnchorId];

  const openStart = startIdx + 0.05;
  const openEnd = inIdx - 0.35; // doors reach 100% open before camera finishes entering
  const closeStart = psIdx + 0.4; // doors stay 100% open until parchment rolls shut
  const closeEnd = outIdx;

  if (u <= openStart) return 0;
  if (u < openEnd) {
    return Math.min(1, Math.max(0, (u - openStart) / (openEnd - openStart)));
  }
  if (u <= closeStart) return 1;
  if (u < closeEnd) {
    return Math.min(1, Math.max(0, 1 - (u - closeStart) / (closeEnd - closeStart)));
  }
  return 0;
}

export function measureAnchorScrollMarks(): number[] {
  const vh = window.innerHeight || 900;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  let prev = 0;

  return TRAIN_ANCHORS.map((id, idx) => {
    const el = document.querySelector<HTMLElement>(`[data-anchor="${id}"]`);
    if (!el) return prev;
    const rect = el.getBoundingClientRect();
    const align = parseFloat(el.dataset.align || "0.5");
    const raw = rect.top + window.scrollY + rect.height / 2 - vh * align;
    const clamped = Math.min(maxScroll, Math.max(idx === 0 ? 0 : prev + 1, raw));
    prev = clamped;
    return clamped;
  });
}

export function scrollYToTimelineU(scrollY: number, marks: number[]): number {
  if (!marks.length || scrollY <= marks[0]) return 0;
  for (let i = 0; i < marks.length - 1; i++) {
    if (scrollY < marks[i + 1]) {
      const span = Math.max(1, marks[i + 1] - marks[i]);
      return i + (scrollY - marks[i]) / span;
    }
  }
  return marks.length - 1;
}

export function scrollToTrainAnchor(id: TrainAnchorId) {
  const el = document.querySelector<HTMLElement>(`[data-anchor="${id}"]`);
  if (!el) return;
  const vh = window.innerHeight || 900;
  const rect = el.getBoundingClientRect();
  const align = parseFloat(el.dataset.align || "0.5");
  const targetY = Math.max(0, rect.top + window.scrollY + rect.height / 2 - vh * align);
  window.scrollTo({ top: targetY, behavior: "smooth" });
}
