import { DRAG, settle, ramp, T, track } from "./timeline";

/** Draws one screen as it is at a moment. `t` is the time of the whole film. */
export type Draw = (root: HTMLElement, t: number) => void;
export type Screen = { name: string; from: number; to: number; fade?: number; /** The page before it leaves first, so that the two never show through each other. */ clear?: boolean; /** Shifts the time of what moves by itself. */ clock?: number; set?: (root: HTMLElement, all: Record<string, string>, agent: Recording) => void; draw?: Draw };

const one = (root: ParentNode, q: string) => {
  const el = root.querySelector<HTMLElement>(q);
  if (!el) throw new Error(`Nothing on the screen fits ${q}`);
  return el;
};
const all = (root: ParentNode, q: string) => [...root.querySelectorAll<HTMLElement>(q)];
const page = (root: ParentNode) => one(root, "main");
const show = (el: HTMLElement, on: boolean) => {
  el.style.display = on ? "" : "none";
};
const typed = (text: string, t: number, from: number, time: number) =>
  text.slice(0, Math.round(text.length * Math.min(1, Math.max(0, (t - from) / time))));

/** A caret after the last typed letter of a text box. */
function caret(root: HTMLElement, box: HTMLTextAreaElement | HTMLInputElement, on: boolean, t: number, name: string) {
  let bar = root.querySelector<HTMLElement>(`[data-caret="${name}"]`);
  if (!bar) {
    bar = document.createElement("div");
    bar.dataset.caret = name;
    bar.style.cssText = "position:absolute;width:1.5px;background:var(--foreground);pointer-events:none";
    box.parentElement!.style.position = "relative";
    box.parentElement!.append(bar);
  }
  const css = getComputedStyle(box);
  const pen = document.createElement("canvas").getContext("2d")!;
  pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  pen.letterSpacing = css.letterSpacing === "normal" ? "0px" : css.letterSpacing;
  const size = parseFloat(css.fontSize);
  const line = parseFloat(css.lineHeight) || size * 1.5;
  // The words wrap as in the box itself.
  const room = box.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  let rows = 1;
  let last = "";
  for (const word of box.value.split(/(?<=\s)/)) {
    if (last && pen.measureText((last + word).trimEnd()).width > room && box instanceof HTMLTextAreaElement) {
      rows++;
      last = "";
    }
    last += word;
  }
  // The box of the Agent grows with its text.
  if (box instanceof HTMLTextAreaElement && box.rows === 1) box.style.height = `${14 + 24 * rows}px`;
  bar.style.left = `${box.offsetLeft + box.clientLeft + parseFloat(css.paddingLeft) + pen.measureText(last).width + 2}px`;
  bar.style.top = `${box.offsetTop + box.clientTop + parseFloat(css.paddingTop) + line * (rows - 1) + (line - size * 1.25) / 2}px`;
  bar.style.height = `${size * 1.25}px`;
  bar.style.opacity = on && (t * 1.9) % 1 < 0.62 ? "1" : "0";
}

const REVIEW_TOPIC = "Smartphone-based screening for diabetic retinopathy in communities without an eye specialist";
const CRITERIA = "Include only studies that tested the camera or the AI on patients. Exclude reviews and comments.";
/** What is asked of the Agent. */
const ASK = [
  "Research how accurate AI is at finding diabetic retinopathy. Compare the real studies in a chart and a table.",
  "Run an experiment: simulate 1,000 people per setting, and generate figures and charts.",
  "Write an IEEE article from this research.",
] as const;

/** Types into the box of the first page. */
const ask = (text: string, click: number, from: number, time: number, sent: number): Draw => (root, t) => {
  const box = one(root, "main textarea") as HTMLTextAreaElement;
  box.value = typed(text, t, from, time);
  caret(root, box, t > click && t < sent, t < from + time ? 0 : t, "topic");
};
/** The mean of what was so in the last `time` seconds, taken at the same
 * distance from every frame, so that the page moves evenly. */
function follow(t: number, time: number, at: (t: number) => number) {
  const steps = Math.round(time * 240);
  let sum = 0;
  let weights = 0;
  for (let i = 0; i < steps; i++) {
    const weight = 1 - Math.cos((2 * Math.PI * (i + 0.5)) / steps);
    sum += weight * at(t - i / 240);
    weights += weight;
  }
  return sum / weights;
}

/* ---------------------------------------------------- the Agent at work */
type State = { t: number; h: string; /** How far the page could be scrolled. */ deep: number };
/** The Agent's page, and for each request the page before it, the page with
 * the request typed in, and everything the page showed during the work. */
export type Recording = { shell: string; turns: { before: string; typed: string; at: number; states: State[] }[] };

/** When the charts of the experiment appear. */
const CHARTS = 5.5;
/** The recorded work, in seconds, against the time of the film. Waiting for
 * the indexes is shortened; the answer is slow enough to read along. */
type Pace = [film: number, work: number][];
const PACES: [Pace, Pace, Pace] = [
  [[0, 0], [1.1, 1.75], [2.6, 14.2], [4.2, 17.1], [5.2, 18.95], [6.3, 20.4], [7.0, 20.6], [13.0, 24.2], [13.3, 24.7]],
  // The work stands still while the charts are looked at.
  [[0, 0], [1.0, 1.3], [2.0, 2.9], [3.1, 4.2], [4.2, 5.6], [5.4, 6.85], [5.5, 6.97], [8.0, 8.1], [12.5, 10.7], [12.8, 11.3]],
  [[0, 0], [0.8, 1.75], [1.2, 3.05], [2.9, 66.4], [3.3, 67.7], [3.5, 68.1], [4.6, 68.6]],
];
const worked = (pace: Pace, start: number) => (t: number) => {
  const at = t - start;
  const i = Math.max(0, pace.findLastIndex(([f]) => at >= f));
  const [f0, w0] = pace[i];
  const next = pace[i + 1];
  if (!next) return w0;
  return w0 + ((at - f0) / (next[0] - f0)) * (next[1] - w0);
};

type Played = { states: State[]; now: number; rows: number[]; /** Where the first chart is in each state. */ chart: number[]; scroller: () => HTMLElement };
const played = new WeakMap<HTMLElement, Played>();

const buildAgent = (turn: number) => (root: HTMLElement, _: Record<string, string>, recording: Recording) => {
  root.innerHTML = recording.shell;
  const main = page(root);
  const scroller = () => one(main, ".min-h-0.flex-1.overflow-y-auto");
  const show: Played = { states: recording.turns[turn].states, now: -1, rows: [], chart: [], scroller };
  // When each line of work appeared.
  show.states.forEach((state) => {
    main.innerHTML = state.h;
    const count = main.querySelectorAll(".ag-row").length;
    while (show.rows.length < count) show.rows.push(state.t);
    const box = scroller();
    const top = box.getBoundingClientRect();
    const scale = top.height / box.offsetHeight || 1;
    const charts = [...box.querySelectorAll("img")].map((img) => img.getBoundingClientRect()).filter((c) => c.width / scale > 300);
    // The second answer has the chart of the first one above it.
    const chart = charts[turn === 1 ? 1 : 0];
    show.chart.push(chart ? (chart.top - top.top) / scale + box.scrollTop : -1);
  });
  // Before the chart is there, nothing has to be kept in its place.
  const first = show.chart.findIndex((c) => c >= 0);
  show.chart = show.chart.map((c, i) => (i < first ? show.chart[first] : c));
  played.set(root, show);
};

const agent = (work: (t: number) => number, start: number, before: number, look?: (t: number, deep: number) => number): Draw => (root, t) => {
  const show = played.get(root)!;
  const main = page(root);
  const at = (time: number) => Math.max(0, show.states.findLastIndex((s) => s.t <= work(time)));
  const k = at(t);
  if (k !== show.now) {
    main.innerHTML = show.states[k].h;
    show.now = k;
  }
  // New lines of work come in softly.
  main.querySelectorAll<HTMLElement>(".ag-row").forEach((row, i) => {
    const age = work(t) - (show.rows[i] ?? 0);
    row.style.opacity = String(Math.min(1, 0.15 + age / 0.35));
  });
  // The page follows the newest words, without jumps: when the lines above the
  // chart fold away, the chart stays where it is.
  const deep =
    show.chart[k] +
    follow(t, 0.8, (time) => {
      if (time < start) return before - show.chart[0];
      const n = at(time);
      return show.states[n].deep - show.chart[n];
    });
  show.scroller().scrollTop = look ? look(t, deep) : deep;
};
const first = agent(worked(PACES[0], T.one), T.one, 0);
/** Both charts are looked at before the page goes on to the answer. */
const second = agent(worked(PACES[1], T.two), T.two, 253, (t, deep) => {
  const at = t - T.two;
  return deep + track(at, [[CHARTS, 0], [CHARTS + 0.8, -330], [CHARTS + 1.9, -330], [CHARTS + 2.9, 0]], 0.9)[0];
});
const third = agent(worked(PACES[2], T.three), T.three, 1339);

/** The box under the last answer, before and while the next request is typed. */
const buildAsk = (turn: number, part: "before" | "typed") => (root: HTMLElement, _: Record<string, string>, recording: Recording) => {
  root.innerHTML = recording.shell;
  page(root).innerHTML = recording.turns[turn][part];
};
const typing = [ask(ASK[0], 22.5, 22.7, 2.5, T.one), ask(ASK[1], 39.4, 39.6, 1.9, T.two), ask(ASK[2], 55.0, 55.2, 1.0, T.three)];
const TYPED = [22.7 + 2.5 / ASK[0].length, 39.6 + 1.9 / ASK[1].length, 55.2 + 1.0 / ASK[2].length];
const asking = (turn: number, deep: number): Draw => (root, t) => {
  const scroller = page(root).querySelector<HTMLElement>(".min-h-0.flex-1.overflow-y-auto");
  if (scroller) scroller.scrollTop = deep;
  typing[turn](root, t);
};

/** The first page, where the film begins and ends. */
const home: Draw = (root) => {
  one(root, "main textarea");
};

/* ------------------------------------------------- the research at work */
/** Seconds each stage is on the screen. */
const REVIEWING = [0.45, 0.45, 0.7, 0.35, 0.6, 0.45, 0.35, 0.35, 0.3, 0.6, 0.6, 0.6, 0.4];

const buildRun = (name: string) => (root: HTMLElement, screens: Record<string, string>) => {
  const list = one(root, ".group.relative").parentElement!;
  const steps = [...list.children] as HTMLElement[];
  // The film shows the work; the button that ends it is not part of the story.
  all(root, "main button").find((b) => b.textContent?.trim() === "Cancel")?.remove();
  steps.forEach((done, i) => {
    const live = document.createElement("div");
    live.innerHTML = screens[`${name}${i}`];
    const now = [...one(live, ".group.relative").parentElement!.children].at(-1) as HTMLElement;
    const step = document.createElement("div");
    step.dataset.step = "";
    // In the last screen the last stage is the one at work, so its finished
    // look is not needed.
    if (i < steps.length - 1) {
      const head = one(done, "button");
      head.dataset.look = "done";
      step.append(head);
    }
    const head = one(now, "button");
    head.dataset.look = "now";
    const body = now.lastElementChild as HTMLElement;
    body.dataset.body = "";
    step.append(head, body);
    step.dataset.line = i < steps.length - 1 ? done.className : "";
    step.dataset.plain = now.className;
    list.append(step);
    done.remove();
  });
};

/** Room for the lines of the stage at work. */
const LINES = 74;

/** The list has its full size from the start and never moves: a finished stage
 * folds at once and the next one appears below it, in its place. */
const research = (STAGES: number[], from: number, took: number): Draw => {
  const STARTS = STAGES.map((_, i) => STAGES.slice(0, i).reduce((a, b) => a + b, 0));
  const whole = STAGES.reduce((a, b) => a + b, 0);
  return (root, t) => {
    const at = t - from - 0.15;
    const now = Math.max(0, STARTS.findLastIndex((s) => at >= s));
    const steps = all(root, "[data-step]");
    steps.forEach((step, i) => {
      show(step, i <= now);
      if (i > now) return;
      step.className = i < now ? step.dataset.line! : step.dataset.plain!;
      step.dataset.state = i < now ? "closed" : "open";
      step.style.marginBottom = "-3px";
      step.style.opacity = "";
      for (const head of all(step, "[data-look]")) show(head, (head.dataset.look === "now") === (i === now));
      const body = one(step, "[data-body]");
      show(body, i === now);
      if (i < now) return;
      const local = at - STARTS[i];
      step.style.opacity = String(ramp(local, 0, 0.22));
      const inner = one(body, ".overflow-y-auto");
      inner.style.maxHeight = "none";
      inner.style.height = `${LINES}px`;
      inner.style.overflow = "hidden";
      const lines = [...inner.children] as HTMLElement[];
      lines.forEach((line, n) => {
        // Only whole lines, one after the other.
        const fits = line.offsetTop - lines[0].offsetTop + line.offsetHeight <= LINES;
        line.style.opacity = fits ? String(ramp(local, 0.08 + n * 0.1, 0.2)) : "0";
      });
    });
    all(root, "main p").find((p) => /^Stage \d+ of/.test(p.textContent ?? ""))!.textContent = `Stage ${now + 1} of ${STAGES.length}`;
    const notes = all(root, "h1 + div > span");
    const seconds = Math.max(1, Math.round(took * Math.min(1, Math.max(0, at) / whole)));
    const time = notes.findIndex((n) => /^(\d+m )?\d+s$/.test(n.textContent?.trim() ?? ""));
    notes[time].textContent = `${seconds}s`;
    // Its place is kept from the start, so that nothing beside it moves.
    notes[time + 1].style.visibility = now >= 5 ? "" : "hidden";
    page(root).scrollTop = 0;
    // The card is as tall as it will be at the end.
    const card = steps[0].parentElement!;
    card.style.minHeight = `${CARD}px`;
  };
};
const CARD = 13 * 32.4 + LINES + 20;

/* ----------------------------------------------------- the article grows */
/** The first page is written before one's eyes and nothing scrolls. Then one
 * soft transition: all fifteen pages at once, and the finished article. */
const LIVE = 4.0;
const SHEETS = 15;
const NAMES = ["Abstract", "I. Introduction", "II. Related Work", "III. Methodology", "IV. Results", "V. Discussion", "VI. Conclusion"];
type Word = { el: HTMLElement; part: number; end: number };
const papers = new WeakMap<HTMLElement, { words: Word[]; rows: Map<HTMLElement, number>; starts: number[]; shown: number }>();

/** Every word of the article gets its own mark, so that it can be written
 * word by word. Places on the page do not change by this. */
function buildPaper(root: HTMLElement, screens: Record<string, string>) {
  // The list as it stands once the article is ready, in the style chosen.
  const ready = document.createElement("div");
  ready.innerHTML = screens.ed0;
  one(root, "#doc-references").replaceWith(one(ready, "#doc-references"));
  const paper = one(root, ".ProseMirror");
  const top = paper.getBoundingClientRect().top;
  const words: Word[] = [];
  const rows = new Map<HTMLElement, number>();
  const starts: number[] = [];
  let part = -1;
  for (const el of [...paper.children] as HTMLElement[]) {
    if (el.id === "pages" || el.matches("[data-rm-pagination]")) continue;
    if (el.tagName === "H2") starts[++part] = words.length;
    if (part < 0) continue;
    const texts: Text[] = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) texts.push(walk.currentNode as Text);
    for (const text of texts) {
      const pieces = (text.textContent ?? "").split(/(?<=\s)/).filter(Boolean);
      if (!pieces.some((p) => p.trim())) continue;
      const spans = pieces.map((p) => {
        const span = document.createElement("span");
        span.textContent = p;
        return span;
      });
      const row = text.parentElement!.closest("tr");
      text.replaceWith(...spans);
      for (const span of spans) {
        if (row && !rows.has(row)) rows.set(row, words.length);
        words.push({ el: span, part, end: 0 });
      }
    }
  }
  if (starts.length !== NAMES.length) throw new Error(`The article has ${starts.length} parts`);
  for (const w of words) w.end = w.el.getBoundingClientRect().bottom - top;
  papers.set(root, { words, rows, starts, shown: -1 });
  all(root, "main button").find((b) => b.textContent?.trim() === "Stop")?.remove();
  const over = document.createElement("div");
  over.dataset.sheets = "";
  over.style.cssText =
    "position:absolute;inset:0;z-index:50;background:var(--background);display:grid;grid-template-columns:repeat(5,166px);gap:18px;place-content:center;opacity:0";
  over.innerHTML = Array.from(
    { length: SHEETS },
    (_, i) =>
      `<img width="396" height="560" src="${root.dataset.pub}media/sheet-${i + 1}.png" style="width:166px;height:235px;background:#fff;border:1px solid var(--border);box-shadow:0 1px 4px rgba(0,0,0,.06)">`,
  ).join("");
  const main = page(root);
  main.style.position = "relative";
  main.firstElementChild!.append(over);
  over.dataset.home = "";
  // The last section is written here, so nothing is left to announce.
  const line = all(root, "main span,main p,main div").find((e) => !e.children.length && e.textContent?.trim() === "Writing the next section");
  if (!line) throw new Error("The line under the article is missing");
  line.closest<HTMLElement>(".flex.flex-col.gap-3")!.style.visibility = "hidden";
}

const writing: Draw = (root, t) => {
  const paper = papers.get(root)!;
  const { words, starts } = paper;
  const at = t - T.write - 0.4;
  const main = page(root);
  main.scrollTop = 0;
  const top = main.getBoundingClientRect().top;
  const scale = main.getBoundingClientRect().height / main.offsetHeight || 1;
  // Only as much as the screen holds is written live, so nothing scrolls.
  const last = words.findIndex((w) => (w.el.getBoundingClientRect().bottom - top) / scale > 800);
  const now = Math.round(last * Math.min(1, Math.max(0, at / LIVE)));
  if (now !== paper.shown) {
    for (let i = 0; i < words.length && (paper.shown < 0 || i < Math.max(now, paper.shown)); i++) words[i].el.style.visibility = i < now ? "" : "hidden";
    paper.shown = now;
  }
  const done = Math.max(0, starts.findLastIndex((s) => now > s));
  const word = all(root, "span").find((s) => /^Writing section/.test(s.textContent ?? "") && !s.children.length)!;
  word.textContent = `Writing section ${done + 1} of 7`;
  one(root, "main span.tabular-nums").textContent = `${Math.max(1, Math.round(at * 6))}s`;
  for (const b of all(root, "main nav button")) {
    const i = NAMES.indexOf(b.textContent ?? "");
    if (i >= 0) show(b, now > starts[i]);
  }
  one(root, "[data-sheets]").style.opacity = String(ramp(at, LIVE + 0.1, 0.8));
};

/* ------------------------------------------------- the edit of chosen text */
type Chosen = { node: Text; from: number; to: number };
const marks = new WeakMap<HTMLElement, Chosen>();
const buildChoice = (root: HTMLElement) => {
  const node = one(root, ".ProseMirror h2 + p").firstChild as Text;
  marks.set(root, { node, from: 0, to: node.data.length });
};
/** Marks the chosen words as the browser does. */
function mark(root: HTMLElement, part: number) {
  const { node, from, to } = marks.get(root)!;
  if (part <= 0) return;
  let end = from;
  if (part >= 1) end = to;
  else {
    // The pointer goes in a straight line from the first to the last word.
    const range = document.createRange();
    const box = (i: number) => {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      return range.getBoundingClientRect();
    };
    const a = box(from);
    const b = box(to - 1);
    const x = a.left + (b.right - a.left) * part;
    const y = (a.top + a.bottom) / 2 + ((b.top + b.bottom) / 2 - (a.top + a.bottom) / 2) * part;
    for (let i = from; i < to; i++) {
      const c = box(i);
      const line = (c.top + c.bottom) / 2;
      const near = Math.abs(line - y) <= ((b.top - a.top) / 10) * 0.52;
      if (near ? c.left + c.width / 2 <= x : line < y) end = i + 1;
    }
  }
  const range = new Range();
  range.setStart(node, from);
  range.setEnd(node, end);
  CSS.highlights.set("chosen", new Highlight(range));
}
const EDIT = "Make the abstract simpler to understand, in italic, font size 11.";
/** The page moves up when the box for the edit opens, and back for the export. */
const LIFT = 140;
const finished: Draw = (root, t) => {
  page(root).scrollTop = LIFT * (settle(t, T.edit + 0.05, 0.5) - ramp(t, 79.8, 0.9));
};
const choose: Draw = (root, t) => {
  finished(root, t);
  mark(root, ramp(t, DRAG.from, DRAG.time));
};
const describe: Draw = (root, t) => {
  finished(root, t);
  const box = one(root, ".ProseMirror").closest(".relative")!.querySelector<HTMLInputElement>("form input")!;
  box.value = typed(EDIT, t, 72.5, 1.9);
  caret(root, box, t < T.sent, t < 74.4 ? 0 : t, "edit");
};
/** The new words come in one after the other, as in the app. */
const fresh: Draw = (root, t) => {
  finished(root, t);
};
const exportMenu: Draw = (root, t) => {
  finished(root, t);
  const over = t < 82.1 ? -1 : t < 82.7 ? 0 : t < 83.15 ? 1 : t < 83.3 ? 2 : t < 83.45 ? 3 : 4;
  all(root, "[role=menuitem]").forEach((el, i) => {
    el.style.background = over === i ? "var(--accent)" : "";
  });
};

/* ------------------------------------------------- the literature review */
const form: Draw = (root, t) => {
  const [topic, rules] = all(root, "main textarea") as HTMLTextAreaElement[];
  topic.value = typed(REVIEW_TOPIC, t, 2.2, 1.3);
  rules.value = typed(CRITERIA, t, 3.95, 0.9);
  caret(root, topic, t > 2.1 && t < 3.75, t < 3.5 ? 0 : t, "topic");
  caret(root, rules, t > 3.75 && t < 4.95, t < 4.85 ? 0 : t, "rules");
  const year = one(root, "input[placeholder=From]") as HTMLInputElement;
  year.value = typed("2018", t, 5.0, 0.3);
  const badge = root.querySelector<HTMLElement>("span.size-4.rounded-full.bg-primary");
  if (badge) show(badge, t >= 5.3);
  page(root).scrollTop = track(t, [[T.form, 0], [6.15, 288]], 0.8)[0];
};

/** The result stands still; only the table is scrolled, once and slowly. */
const overview: Draw = (root) => {
  page(root).scrollTop = 0;
};
const matrix: Draw = (root, t) => {
  one(root, ".overflow-y-scroll.max-h-\\[64vh\\]").scrollTop = track(t - T.matrix, [[0, 0], [1.2, 0], [4.4, 480]], 3.2)[0];
};

const ONE = 2.2 + 1.3 / REVIEW_TOPIC.length;
const TOLD = 72.5 + 1.9 / EDIT.length;
export const SCREENS: Screen[] = [
  { name: "dash0", from: -1, to: T.form + 0.3, draw: home },
  // The Literature Reviewer.
  { name: "lit0", from: T.form, to: ONE, fade: 0.3, clear: true, draw: form },
  { name: "lit1", from: ONE, to: 6.25, draw: form },
  { name: "lit2", from: 6.25, to: 6.8, draw: form },
  { name: "lit3", from: 6.8, to: T.look + 0.3, draw: form },
  { name: "lrun12", from: T.look, to: T.review + 0.35, fade: 0.3, clear: true, set: buildRun("lrun"), draw: research(REVIEWING, T.look, 54) },
  { name: "rev0", from: T.review, to: T.matrix, fade: 0.3, clear: true, draw: overview },
  { name: "rev1", from: T.matrix, to: T.agent + 0.3, draw: matrix },
  // The Agent: research, an experiment, an article.
  { name: "ask", from: T.agent, to: TYPED[0], fade: 0.3, clear: true, set: buildAsk(0, "before"), draw: asking(0, 0) },
  { name: "ask", from: TYPED[0], to: T.one + 0.3, set: buildAsk(0, "typed"), draw: asking(0, 0) },
  { name: "agent", from: T.one, to: 39.35, fade: 0.25, clear: true, set: buildAgent(0), draw: first },
  { name: "ask", from: 39.35, to: TYPED[1], set: buildAsk(1, "before"), draw: asking(1, 253) },
  { name: "ask", from: TYPED[1], to: T.two, set: buildAsk(1, "typed"), draw: asking(1, 253) },
  { name: "agent", from: T.two, to: 55.05, set: buildAgent(1), draw: second },
  { name: "ask", from: 55.05, to: TYPED[2], set: buildAsk(2, "before"), draw: asking(2, 1339) },
  { name: "ask", from: TYPED[2], to: T.three, set: buildAsk(2, "typed"), draw: asking(2, 1339) },
  { name: "agent", from: T.three, to: T.write + 0.3, set: buildAgent(2), draw: third },
  // The Article Writer.
  { name: "gen7", from: T.write, to: T.ready + 0.3, fade: 0.3, clear: true, set: buildPaper, draw: writing },
  { name: "ed0", from: T.ready, to: DRAG.from + DRAG.time + 0.12, fade: 0.3, clear: true, set: buildChoice, draw: choose },
  { name: "ed1", from: DRAG.from + DRAG.time + 0.12, to: T.edit + 0.05, set: buildChoice, draw: choose },
  { name: "ed2", from: T.edit + 0.05, to: TOLD, draw: describe },
  { name: "ed3", from: TOLD, to: T.sent, draw: describe },
  { name: "ed4", from: T.sent, to: T.fresh, draw: finished },
  { name: "ed5", from: T.fresh, to: 79.5, draw: fresh },
  { name: "ed6", from: 79.5, to: T.menu, draw: finished },
  { name: "ed7", from: T.menu, to: T.end + 0.6, draw: exportMenu },
  // The film ends where it began, so that the loop has no jump.
  { name: "dash0", from: T.stop - 0.5, to: T.stop + 1, fade: 0.45, clock: -T.stop, draw: home },
];
