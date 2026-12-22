// Loading metrics with Lighthouse (desktop preset), median of 3 runs.
// Usage: node perf/loading.mjs <dist of `npm run build`> [output prefix]
import { writeFileSync } from 'node:fs';
import lighthouse, { desktopConfig } from 'lighthouse';
import { launch, median, preparePage, serve } from './lib.mjs';

const RUNS = 3;
const PAGES = { login: '/login', staff: '/staff' };
const METRICS = {
  fcp: 'first-contentful-paint',
  lcp: 'largest-contentful-paint',
  tbt: 'total-blocking-time',
  speedIndex: 'speed-index',
  transferKb: 'total-byte-weight',
  unusedJsKb: 'unused-javascript',
};
const [dist, prefix] = process.argv.slice(2);

const { url, close } = await serve(dist);
const browser = await launch();
const result = {};

for (const [name, path] of Object.entries(PAGES)) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await preparePage(page, name !== 'login');
    const { lhr, report } = await lighthouse(
      url + path,
      { onlyCategories: ['performance'], output: 'html', disableStorageReset: true, logLevel: 'error' },
      desktopConfig,
      page,
    );
    runs.push({ lhr, report, score: lhr.categories.performance.score * 100 });
    await context.close();
  }
  result[name] = { score: median(runs.map((r) => r.score)) };
  for (const [key, audit] of Object.entries(METRICS)) {
    const value = (r) => {
      const a = r.lhr.audits[audit];
      if (key === 'unusedJsKb') return (a.details?.overallSavingsBytes ?? 0) / 1024;
      return key === 'transferKb' ? a.numericValue / 1024 : a.numericValue;
    };
    result[name][key] = Math.round(median(runs.map(value)));
  }
  if (prefix) writeFileSync(`${prefix}-${name}.html`, runs.find((r) => r.score === result[name].score).report);
}

await browser.close();
close();
console.log(JSON.stringify(result, null, 1));
if (prefix) writeFileSync(`${prefix}.json`, JSON.stringify(result, null, 1));
