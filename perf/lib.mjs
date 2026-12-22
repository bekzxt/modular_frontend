import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import puppeteer from 'puppeteer-core';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

/** Static server with gzip and SPA fallback, closer to production than `vite preview`. */
export async function serve(dist) {
  const cache = new Map();
  const server = createServer((req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    const isAsset = path.startsWith('/assets/');
    let file = join(dist, path);
    if (!isAsset) file = join(dist, 'index.html');
    if (!existsSync(file)) return res.writeHead(404).end();
    const type = TYPES[extname(file)];
    if (!type) return createReadStream(file).pipe(res);
    if (!cache.has(file)) cache.set(file, gzipSync(readFileSync(file)));
    res.writeHead(200, { 'Content-Type': type, 'Content-Encoding': 'gzip' }).end(cache.get(file));
  });
  await new Promise((resolve) => server.listen(0, resolve));
  return { url: `http://localhost:${server.address().port}`, close: () => server.close() };
}

export const launch = () =>
  puppeteer.launch({
    executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--window-size=1280,1000'],
    defaultViewport: { width: 1280, height: 1000 },
  });

/** Signs in and makes the latency of the mock API constant (475 ms), so runs are comparable. */
export async function preparePage(page, loggedIn = true) {
  await page.evaluateOnNewDocument((token) => {
    Math.random = () => 0.5;
    if (token) localStorage.setItem('kpi.token', token);
  }, loggedIn ? 'mock-token-u1' : null);
}

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}
