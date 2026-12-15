import { Easing, interpolate } from "remotion";

export type Point = { x: number; y: number };

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

// All demo timings are seconds relative to the browser sequence.
export const demoTiming = {
  panelOpens: 2.85,
  ratingAppears: 5.85,
  reactionMove: 10.85,
  reactionClick: 12.35,
  reportMove: 15.9,
  reportClick: 17.8,
  reportOpens: 18.15,
  pullBack: 45.4,
  browserEnds: 46.65,
};

// Report timings are relative to the report sequence.
export const reportTiming = {
  claimScroll: 5.5,
  claimSettles: 7.35,
  scoreScroll: 15.5,
  scoreSettles: 17.25,
  factorMove: 19.4,
  factorClick: 20.85,
};

const browserWidth = 1620;
const toolbarButton = { x: browserWidth - 126, y: 78 };
const popupWidth = 320;
const popupZoom = 1.38;

export const browserLayout = {
  width: browserWidth,
  height: 906,
  toolbarButton,
  panel: {
    x: toolbarButton.x + 18 - popupWidth * popupZoom,
    y: 103,
    width: popupWidth,
    zoom: popupZoom,
  },
};

export const popupPoint = (x: number, y: number): Point => ({
  x: browserLayout.panel.x + x * popupZoom,
  y: browserLayout.panel.y + y * popupZoom,
});

export const pressScale = (frame: number, clickFrame: number) =>
  interpolate(frame - clickFrame, [-4, 0, 7], [1, 0.9, 1], ease);
