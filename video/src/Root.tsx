import { Composition } from "remotion";
import { Film } from "./Film";
import { FPS, LENGTH } from "./timeline";

/* Laid out like the app in a 1440 by 810 window and rendered at 16/9 of that
   size, which gives 2560 by 1440 with every letter drawn at full sharpness:
   npx remotion render Light --scale=1.7777777777777777 */
const size = { width: 1440, height: 810, fps: FPS, durationInFrames: LENGTH } as const;

export const Root = () => (
  <>
    <Composition id="Light" component={Film} {...size} defaultProps={{ theme: "light" as const }} />
  </>
);
