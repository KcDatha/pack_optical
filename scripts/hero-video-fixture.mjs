// Builds a throwaway copy of the site in dist-hero-video/ with the hero video slot filled by a 1 s fixture clip, and serves it.
// Used by tests/e2e/hero-video.spec.ts and by `node scripts/hero-video-fixture.mjs shots` (d-13 / m-13 screenshots).
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';

export const OUT = 'dist-hero-video';
export const hasFfmpeg = () => spawnSync('ffmpeg', ['-version']).status === 0;

export function buildFixture() {
  execFileSync('npx', ['astro', 'build', '--outDir', OUT], { stdio: 'ignore', env: { ...process.env, HERO_VIDEO_WEBM: '/videos/fixture.webm', HERO_VIDEO_MP4: '/videos/fixture.mp4' } });
  fs.mkdirSync(path.join(OUT, 'videos'), { recursive: true });
  const src = ['-y', '-f', 'lavfi', '-i', 'testsrc2=s=640x360:r=24:d=1'];
  execFileSync('ffmpeg', [...src, '-c:v', 'libvpx-vp9', '-b:v', '200k', path.join(OUT, 'videos/fixture.webm')], { stdio: 'ignore' });
  execFileSync('ffmpeg', [...src, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', path.join(OUT, 'videos/fixture.mp4')], { stdio: 'ignore' });
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webm': 'video/webm', '.mp4': 'video/mp4' };
export function serve(port) {
  const server = http.createServer((req, res) => {
    let p = path.join(OUT, decodeURIComponent(req.url.split('?')[0]));
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
    const size = fs.statSync(p).size; const type = types[path.extname(p)] || 'application/octet-stream';
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m) { const a = Number(m[1] || 0), b = m[2] ? Number(m[2]) : size - 1; res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 }); return fs.createReadStream(p, { start: a, end: b }).pipe(res); }
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size }); fs.createReadStream(p).pipe(res);
  });
  return new Promise((r) => server.listen(port, () => r(server)));
}

if (process.argv[2] === 'shots') {
  const { chromium, devices } = await import('@playwright/test');
  buildFixture(); const server = await serve(4326); const b = await chromium.launch();
  for (const [pre, opts] of [['d', { viewport: { width: 1440, height: 900 } }], ['m', { ...devices['Pixel 7'] }]]) {
    const p = await (await b.newContext(opts)).newPage();
    await p.goto('http://localhost:4326/', { waitUntil: 'networkidle' });
    await p.waitForSelector('#heroVideo.on', { timeout: 10000 }).catch(() => console.log(pre, 'video did not reach playing'));
    await p.screenshot({ path: `docs/olea-shots/${pre}-13.png` });
  }
  await b.close(); server.close();
}
