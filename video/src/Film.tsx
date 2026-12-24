import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, cancelRender } from "remotion";
import { EndCard } from "./EndCard";
import { type Recording, type Screen, SCREENS } from "./screens";
import { camera, FPS, pointer, ramp, T } from "./timeline";

type Theme = "light" | "dark";

/** The app's own page code, styles and fonts, saved from the real screens. */
type App = { pages: Record<string, string>; agent: Recording };

function useApp(theme: Theme) {
  const [app, setApp] = useState<App | null>(null);
  const [wait] = useState(() => delayRender("The app's screens, styles and fonts"));
  useLayoutEffect(() => {
    document.documentElement.className = `__variable_f2c530 ${theme}`;
    document.documentElement.style.colorScheme = theme;
    (async () => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = staticFile("app.css");
      const styled = new Promise((ok, no) => {
        link.onload = ok;
        link.onerror = no;
      });
      document.head.append(link);
      await styled;
      // Nothing moves by itself here: every frame is drawn from its number.
      const still = document.createElement("style");
      still.textContent =
        "*,*::before,*::after{transition:none!important;scrollbar-width:none!important;caret-color:transparent!important}*::-webkit-scrollbar{display:none!important}.film{text-rendering:geometricPrecision;-webkit-font-smoothing:antialiased}::highlight(chosen){background-color:color-mix(in oklab,var(--primary) 25%,transparent)}";
      document.head.append(still);
      const pub = staticFile("app.css").replace("app.css", "");
      const raw = (await (await fetch(staticFile(`screens/${theme}.json`))).json()) as Record<string, string>;
      const agent = JSON.parse((await (await fetch(staticFile("screens/agent.json"))).text()).replaceAll("PUB/", pub)) as Recording;
      const ready = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v.replaceAll("PUB/", pub)]));
      await Promise.all([400, 500, 600, 700].map((w) => document.fonts.load(`${w} 16px "Google Sans"`)));
      await Promise.all(
        [...new Set((Object.values(ready).join("") + agent.turns.flatMap((turn) => [turn.before, turn.typed, ...turn.states.map((s) => s.h)]).join("")).match(/src="[^"]+\.(?:svg|png)"/g) ?? [])]
          .map((s) => s.slice(5, -1))
          .map((src) => {
            const img = new Image();
            img.src = src;
            return img.decode();
          }),
      );
      setApp({ pages: ready, agent });
      continueRender(wait);
    })().catch(cancelRender);
  }, [theme, wait]);
  return app;
}

/** What lies under the pointer answers it: an option of the side bar lights up
 * before it is clicked, and everything that is clicked goes down and comes back. */
function answer(root: HTMLElement, t: number) {
  const { x, y, press, last } = pointer(t);
  const frame = root.getBoundingClientRect();
  const scale = frame.width / 1440;
  for (const old of root.querySelectorAll<HTMLElement>("[data-touched]")) {
    old.style.scale = old.style.filter = old.style.background = "";
    delete old.dataset.touched;
  }
  /** The smallest thing to click at a place of the window. */
  const under = (px: number, py: number) => {
    let hit: HTMLElement | undefined;
    let size = Infinity;
    for (const el of root.querySelectorAll<HTMLElement>("a,button,[role=menuitem]")) {
      const box = el.getBoundingClientRect();
      const [l, u] = [frame.left + px * scale, frame.top + py * scale];
      if (!box.width || l < box.left || l > box.right || u < box.top || u > box.bottom || box.width * box.height >= size) continue;
      hit = el;
      size = box.width * box.height;
    }
    return hit;
  };
  const options = [...root.querySelectorAll<HTMLElement>("a")].filter(
    (a) => a.offsetWidth > 0 && !a.closest("main") && /^(Agent|Researcher|Literature Reviewer|Article Writer)$/.test(a.textContent?.trim() ?? ""),
  );
  // The option that was clicked is the chosen one at once, before its page is there.
  if (last !== undefined) {
    const at = pointer(last);
    const picked = under(at.x, at.y);
    if (picked && options.includes(picked) && !picked.className.includes("text-primary")) {
      const chosen = options.find((a) => a.className.includes("text-primary"));
      if (chosen) {
        [chosen.className, picked.className] = [picked.className, chosen.className];
        const [a, b] = [chosen.parentElement!, picked.parentElement!];
        [a.className, b.className] = [b.className, a.className];
      } else {
        picked.className = picked.className.replace("text-muted-foreground", "font-medium text-primary");
        const row = picked.parentElement!;
        row.className = row.className.replace("hover:bg-accent", "bg-[color-mix(in_oklab,var(--primary)_12%,transparent)]");
      }
    }
  }
  const hit = under(x, y);
  if (!hit) return;
  const option = options.includes(hit);
  const target = option ? hit.parentElement! : hit;
  target.dataset.touched = "";
  if (option && !hit.className.includes("text-primary")) target.style.background = "var(--accent)";
  if (press > 0) {
    target.style.scale = String(1 - 0.07 * press);
    target.style.filter = `brightness(${1 - 0.12 * press})`;
  }
}

/** Seconds in which a page leaves before the next one appears. */
const LEAVE = 0.12;

function View({ screen, next, app, t }: { screen: Screen; next?: Screen; app: App; t: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const built = useRef(false);
  useLayoutEffect(() => {
    const root = ref.current!;
    if (!built.current) {
      root.dataset.pub = staticFile("app.css").replace("app.css", "");
      root.innerHTML = app.pages[screen.name] ?? "";
      screen.set?.(root, app.pages, app.agent);
      built.current = true;
    }
    CSS.highlights.delete("chosen");
    screen.draw?.(root, t);
    if (t < T.end) answer(root, t);
    const gone = next?.clear ? ramp(t, next.from, LEAVE) : 0;
    const main = root.querySelector<HTMLElement>("main");
    // Only what is on the page leaves; the frame of the app stays where it is.
    for (const part of main ? [...main.children] : []) (part as HTMLElement).style.opacity = gone ? String(1 - gone) : "";
    for (const over of root.querySelectorAll<HTMLElement>("[role=dialog],[data-radix-popper-content-wrapper],[data-state=open].fixed"))
      if (gone) over.style.opacity = String(1 - gone);
    // A frame is taken only when its pictures are there.
    const missing = [...root.querySelectorAll("img")].filter((img) => !img.complete || !img.naturalWidth);
    if (missing.length) {
      const hold = delayRender("Pictures of this frame");
      Promise.all(missing.map((img) => img.decode())).then(() => continueRender(hold), cancelRender);
    }
    for (const move of root.getAnimations({ subtree: true })) {
      const on = (move.effect as KeyframeEffect | null)?.target;
      const opens = on instanceof Element && on.closest("[data-radix-popper-content-wrapper],.fa-fresh");
      move.pause();
      // A menu opens and new words come when their screen begins; everything else is long under way.
      move.currentTime = (opens ? t - screen.from : t + (screen.clock ?? 0) + 20) * 1000;
    }
  });
  return (
    <div
      ref={ref}
      className="radix-themes film"
      data-is-root-theme="true"
      data-accent-color="brown"
      data-gray-color="sand"
      data-has-background="false"
      data-panel-background="translucent"
      data-radius="large"
      data-scaling="100%"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        // Fixed parts of the page belong to this window, not to the film.
        transform: "translateZ(0)",
        background: "var(--background)",
        fontFamily: "var(--font-sans)",
        color: "var(--foreground)",
        opacity: screen.fade ? ramp(t, screen.from + (screen.clear ? LEAVE : 0), screen.fade) : 1,
      }}
    />
  );
}

function Pointer({ t, view }: { t: number; view: { s: number; x: number; y: number } }) {
  const { x, y, press, ring } = pointer(t);
  const seen = 1 - ramp(t, T.end - 0.5, 0.4) + ramp(t, T.stop - 0.5, 0.45);
  // At the end the pointer is back where the film starts.
  const back = t > T.end ? pointer(0) : { x, y };
  const size = (22 + 5 * (view.s - 1)) * (1 - 0.22 * press);
  const tip = { x: back.x * view.s + view.x, y: back.y * view.s + view.y };
  const wide = (8 + 26 * ring) * (0.8 + 0.2 * view.s);
  return (
    <>
    {ring < 1 && t < T.end && (
      <div
        style={{
          position: "absolute",
          left: tip.x - wide / 2,
          top: tip.y - wide / 2,
          width: wide,
          height: wide,
          borderRadius: 999,
          border: "1.5px solid var(--foreground)",
          opacity: 0.45 * (1 - ring) ** 1.5,
        }}
      />
    )}
    <svg
      viewBox="0 0 24 24"
      style={{
        position: "absolute",
        left: back.x * view.s + view.x,
        top: back.y * view.s + view.y,
        width: size * 1.25,
        height: size * 1.25,
        opacity: seen,
        transform: "translate(-17%, -9%)",
        overflow: "visible",
        filter: "drop-shadow(0 1px 2px rgba(0,0,0,.35))",
      }}
    >
      <path d="M4.2 2.3v16.6l4.1-3.9 2.6 6.1 3-1.3-2.6-6h5.7z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
    </>
  );
}

export function Film({ theme }: { theme: Theme }) {
  const app = useApp(theme);
  const t = useCurrentFrame() / FPS;
  if (!app) return null;
  const view = camera(t);
  return (
    <AbsoluteFill style={{ background: "var(--background)", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "0 0",
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`,
        }}
      >
        {SCREENS.map((s, i) =>
          t >= s.from && t < s.to && s.from <= T.end ? <View key={i} screen={s} next={SCREENS[i + 1]} app={app} t={t} /> : null,
        )}
      </div>
      <EndCard t={t} />
      {t >= SCREENS.at(-1)!.from && <View screen={SCREENS.at(-1)!} app={app} t={t} />}
      <Pointer t={t} view={view} />
    </AbsoluteFill>
  );
}
