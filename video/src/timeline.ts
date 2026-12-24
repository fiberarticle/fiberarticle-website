import { Easing, interpolate } from "remotion";

export const FPS = 60;

/** When each part starts, in seconds. */
export const T = {
  /** Literature Reviewer: its page, the work, the review, the matrix. */
  form: 1.15,
  look: 8.1,
  review: 14.6,
  matrix: 16.6,
  /** The Agent: its page, and when each of the three requests is sent. */
  agent: 21.5,
  one: 26,
  two: 42.2,
  three: 56.9,
  /** Article Writer: writing, the finished article, the edit. */
  write: 61.5,
  ready: 68.3,
  edit: 72,
  sent: 75.2,
  fresh: 76.4,
  menu: 81.4,
  end: 84.5,
  stop: 88.9,
} as const;

export const LENGTH = Math.round(T.stop * FPS);

export const SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** 0 before `from`, 1 after `from + time`, smooth in between. */
export const ramp = (t: number, from: number, time: number, easing = SMOOTH) =>
  interpolate(t, [from, from + time], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
export const settle = (t: number, from: number, time: number) => ramp(t, from, time, OUT);

type Point = readonly [at: number, ...values: number[]];

/** Moves between points of rest: each move ends at the time given for its
 * point and takes `move` seconds, or less when the points are closer. */
export function track(t: number, points: readonly Point[], move: number): number[] {
  let now = points[0].slice(1) as number[];
  for (let i = 1; i < points.length; i++) {
    const [at, ...to] = points[i];
    const time = Math.min(move, at - points[i - 1][0]);
    const k = ramp(t, at - time, time);
    if (k <= 0) break;
    now = now.map((v, n) => v + (to[n] - v) * k);
  }
  return now;
}

/** The camera: what it looks at, in the 1440 by 810 window, and how close. It
 * comes near only while a prompt is given. Once it is sent, the whole app is
 * in the picture until the next prompt. */
const CAMERA: Point[] = [
  [0, 720, 405, 1],
  // Literature Reviewer.
  [1.4, 720, 405, 1],
  [2.5, 849, 330, 1.35],
  [5, 849, 330, 1.35],
  [6, 849, 430, 1.35],
  [7.9, 849, 430, 1.35],
  [9, 720, 405, 1],
  // The three requests to the Agent.
  [21.8, 720, 405, 1],
  [22.9, 849, 270, 1.5],
  [25.9, 849, 270, 1.5],
  [27, 720, 405, 1],
  [38.9, 720, 405, 1],
  [39.8, 849, 600, 1.5],
  [42.1, 849, 600, 1.5],
  [43.2, 720, 405, 1],
  [54.5, 720, 405, 1],
  [55.4, 849, 600, 1.5],
  [56.8, 849, 600, 1.5],
  [57.9, 720, 405, 1],
  // The edit.
  [68.6, 720, 405, 1],
  [69.5, 980, 640, 1.35],
  [75.2, 980, 640, 1.35],
  [76.3, 720, 405, 1],
];

export function camera(t: number) {
  const [x, y, s] = track(t, CAMERA, 1.5);
  return {
    s,
    // Never look past the edge of the window.
    x: Math.min(0, Math.max(1440 - 1440 * s, 720 - x * s)),
    y: Math.min(0, Math.max(810 - 810 * s, 405 - y * s)),
  };
}

/** The abstract is marked while the pointer goes from its first to its last word. */
export const DRAG = { from: 69.8, time: 1.3 } as const;

/** The pointer rests at each place from its time on. */
const POINTER: Point[] = [
  [0, 520, 330],
  [0.8, 112, 208],
  [1.2, 112, 208],
  [2.05, 760, 262],
  [2.85, 760, 262],
  [3.65, 740, 440],
  [4.9, 700, 602],
  [5.3, 700, 602],
  [6.1, 696, 363],
  [6.65, 743, 363],
  [7.7, 1117, 570],
  [9.2, 1330, 520],
  [15.3, 1330, 520],
  [16.4, 440, 221],
  [17.8, 1395, 640],
  [20.0, 1395, 640],
  [21.1, 112, 132],
  [21.6, 112, 132],
  [22.45, 640, 262],
  [24.8, 640, 262],
  [25.8, 1181, 299],
  [27.4, 1330, 600],
  [38.4, 1330, 600],
  [39.3, 640, 711],
  [41.2, 640, 711],
  [42.05, 1182, 747],
  [43.6, 1330, 600],
  [53.9, 1330, 600],
  [54.9, 640, 711],
  [55.9, 640, 711],
  [56.75, 1182, 747],
  [57.9, 1300, 560],
  [60.1, 1300, 560],
  [61.25, 585, 548],
  [62.9, 1395, 560],
  [68.4, 1395, 560],
  [69.55, 655, 550],
  [DRAG.from, 655, 550],
  [DRAG.from + DRAG.time, 940, 730],
  [71.9, 1320, 551],
  [72.7, 1120, 683],
  [74, 1120, 683],
  [74.95, 1337, 683],
  [76.7, 1395, 560],
  [80.3, 1395, 560],
  [81.3, 1248, 49],
  [82.2, 1150, 121],
  [82.9, 1150, 169],
  [83.6, 1150, 313],
];

const CLICKS = [0.95, 2.1, 3.75, 4.95, 6.2, 6.75, 7.85, 16.5, 21.28, 22.5, 25.9, 39.4, 42.1, 55, 56.8, 61.4, T.edit, 75.05, 81.35];
/** The button of the mouse stays down here. */
const HOLDS: [number, number][] = [[DRAG.from - 0.1, DRAG.from + DRAG.time + 0.08]];

export function pointer(t: number) {
  const [x, y] = track(t, POINTER, t > DRAG.from - 0.2 && t < DRAG.from + DRAG.time + 0.01 ? DRAG.time : 0.95);
  // Down fast, up a little slower, like a finger on a button.
  const near = (at: number) => 1 - Math.min(1, t < at ? (at - t) / 0.09 : (t - at) / 0.2);
  const press = Math.max(...CLICKS.map(near), ...HOLDS.map(([a, b]) => (t >= a && t <= b ? 1 : Math.max(near(a), near(b)))));
  // The ring that spreads from the tip after a click, from 0 to 1.
  const last = CLICKS.findLast((c) => t >= c);
  const ring = last === undefined ? 1 : Math.min(1, (t - last) / 0.42);
  return { x, y, press, ring, last: last !== undefined && t - last < 0.8 ? last : undefined };
}
