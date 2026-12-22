// Rendering cost of typical actions on the staff page.
// Usage: node perf/interactions.mjs <dist of `npm run build:profile`> [output.json]
//
// React calls the DevTools hook after every commit. The script installs its own small hook and
// reads the same data React DevTools Profiler shows: render duration and rendered components.
import { writeFileSync } from 'node:fs';
import { launch, median, preparePage, serve } from './lib.mjs';

// at least 3 timed runs; fast scenarios are repeated more, because short times are noisier
const MIN_RUNS = 3;
const MAX_RUNS = 9;
const BUDGET_MS = 10_000;
const [dist, output] = process.argv.slice(2);

function installHook() {
  const perf = { commits: [], events: [], countComponents: false, lastCommit: 0 };
  window.__perf = perf;

  // same rule as in DevTools: a component is rendered if it is new or has the PerformedWork flag
  const COMPONENT_TAGS = new Set([0, 1, 11, 14, 15]);
  function countRendered(fiber, counts) {
    const prev = fiber.alternate;
    if (COMPONENT_TAGS.has(fiber.tag) && (prev === null || fiber.flags & 1)) {
      const type = fiber.type?.type ?? fiber.type?.render ?? fiber.type;
      const name = type?.displayName ?? type?.name ?? 'Anonymous';
      counts[name] = (counts[name] ?? 0) + 1;
    }
    if (prev !== null && prev.child === fiber.child) return;
    for (let child = fiber.child; child; child = child.sibling) countRendered(child, counts);
  }

  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true,
    renderers: new Map(),
    inject: () => 1,
    checkDCE() {},
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    onCommitFiberRoot(_, root) {
      perf.lastCommit = performance.now();
      const commit = { duration: root.current.actualDuration, counts: {} };
      if (perf.countComponents) countRendered(root.current, commit.counts);
      perf.commits.push(commit);
    },
  };
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) perf.events.push(e.duration);
  }).observe({ type: 'event', durationThreshold: 16 });
}

const { url, close } = await serve(dist);
const browser = await launch();
const page = await browser.newPage();
await preparePage(page);
await page.evaluateOnNewDocument(installHook);

const reset = (count) =>
  page.evaluate((c) => Object.assign(window.__perf, { commits: [], events: [], countComponents: c, lastCommit: performance.now() }), count);

async function record(action, count) {
  await reset(count);
  await action();
  // the mock API answers after 475 ms, so 800 ms without commits means everything is done
  await page.waitForFunction(() => performance.now() - window.__perf.lastCommit > 800, { polling: 100 });
  return page.evaluate(() => {
    const { commits, events } = window.__perf;
    const counts = {};
    for (const c of commits) for (const [k, v] of Object.entries(c.counts)) counts[k] = (counts[k] ?? 0) + v;
    return {
      renderMs: commits.reduce((sum, c) => sum + c.duration, 0),
      commits: commits.length,
      eventMs: Math.max(0, ...events),
      components: Object.values(counts).reduce((a, b) => a + b, 0),
      top: Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6)),
    };
  });
}

const clickAt = async (selector) => {
  const box = await (await page.$(selector)).boundingBox();
  await page.mouse.click(box.x + 20, box.y + box.height / 2);
};
const SEARCH = '.filters input';

const scenarios = {
  // rows are chosen by position, the same people in every version
  select: { run: (i) => clickAt(`.staff-table-body [role=row][data-n="${i}"]`) },
  type: {
    run: () => page.keyboard.press('a'),
    before: () => page.focus(SEARCH),
    after: () => page.keyboard.press('Backspace'),
  },
  sort: { run: () => clickAt('.staff-row.head [role=columnheader]:nth-child(6) button') },
};

await page.goto(`${url}/settings`);
await page.waitForSelector('nav a[href="/staff"]');
const result = {
  open: await record(async () => {
    await page.click('nav a[href="/staff"]');
    await page.waitForSelector('.staff-table-body [role=row]');
  }, true),
};

for (const [name, { run, before, after }] of Object.entries(scenarios)) {
  const samples = [];
  const once = async (i, count) => {
    await page.evaluate(() =>
      document.querySelectorAll('.staff-table-body [role=row]').forEach((row, n) => n < 11 && (row.dataset.n = n)),
    );
    await before?.();
    const sample = await record(() => run(i), count);
    if (after) await record(after, false);
    return sample;
  };
  const started = Date.now();
  while (samples.length < MIN_RUNS || (samples.length < MAX_RUNS && Date.now() - started < BUDGET_MS)) {
    samples.push(await once(samples.length + 1, false));
  }
  // separate run: counting components takes time, so it must not affect the timing
  const counted = await once(MAX_RUNS + 1, true);
  result[name] = {
    renderMs: median(samples.map((s) => s.renderMs)),
    renderRange: [Math.min(...samples.map((s) => s.renderMs)), Math.max(...samples.map((s) => s.renderMs))],
    eventMs: median(samples.map((s) => s.eventMs)),
    runs: samples.length,
    commits: counted.commits,
    components: counted.components,
    top: counted.top,
  };
}

result.domNodes = await page.evaluate(() => document.querySelectorAll('*').length);
const cdp = await page.createCDPSession();
await cdp.send('HeapProfiler.collectGarbage');
result.heapMb = (await page.metrics()).JSHeapUsedSize / 1024 / 1024;

await browser.close();
close();
console.log(JSON.stringify(result, null, 1));
if (output) writeFileSync(output, JSON.stringify(result, null, 1));
