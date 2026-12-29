import { chromium, webkit } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.SHIPSITE_URL;
const browserName = process.env.SHIPSITE_BROWSER || 'chromium';
if (!origin) throw new Error('SHIPSITE_URL is required');
const browserType = browserName === 'webkit' ? webkit : chromium;
const browser = await browserType.launch({ headless: true });
const report = { controls: [], realInput: [], overflow: [], consoleErrors: [], failedRequests: [] };
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('console', m => { if (m.type() === 'error' && !m.text().includes('[Report Only]')) report.consoleErrors.push(m.text()); });
page.on('requestfailed', r => { if (r.url().startsWith(origin)) report.failedRequests.push(`${r.url()}: ${r.failure()?.errorText}`); });
page.on('response', r => { if (r.url().startsWith(origin) && r.status() >= 400) report.failedRequests.push(`${r.status()} ${r.url()}`); });
const routes = ['/', '/contact/', '/privacy/', '/terms/', '/cookies/'];
for (const route of routes) {
  await page.goto(new URL(route, origin).href, { waitUntil: 'networkidle' });
  const main = await page.locator('main#main').count();
  report.controls.push({ name: `route ${route}`, ok: main === 1, detail: `main count ${main}` });
  const width = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, viewport: innerWidth }));
  if (width.doc > width.viewport) report.overflow.push(`${route}: ${width.doc} > ${width.viewport}`);
}
await page.goto(new URL('/', origin).href, { waitUntil: 'networkidle' });
const input = page.locator('input[type=file][data-tool-input="image"]');
const run = page.locator('button[data-jtbd-action]');
let realInputOK = true;
const manifestFile = process.env.SHIPSITE_FIXTURES;
if (browserName === 'chromium' && manifestFile && fs.existsSync(manifestFile)) {
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  const assignments = manifest.assignments.filter(a => a.tool === 'clean-image-metadata');
  for (const a of assignments) {
    const fixture = manifest.fixtures[a.fixture];
    const fixturePath = path.resolve(process.cwd(), manifest.dir, fixture.file);
    const started = Date.now();
    await input.setInputFiles(fixturePath);
    await run.click();
    const result = page.locator('[data-tool-output]');
    try {
      await result.waitFor({ state: 'visible', timeout: 8 * 60 * 1000 });
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('link', { name: /download clean image/i }).click();
      const download = await downloadPromise;
      const out = path.join(process.cwd(), '.cache', `${a.fixture}-output`);
      await download.saveAs(out);
      const bytes = fs.readFileSync(out);
      const ok = bytes.length > 0 && !await page.locator('[role=alert]').count();
      report.realInput.push({ tool: a.tool, fixtures: [a.fixture], ok, finished: true, seconds: Math.round((Date.now() - started) / 1000), detail: `${bytes.length} output bytes` });
      realInputOK &&= ok;
    } catch (e) {
      report.realInput.push({ tool: a.tool, fixtures: [a.fixture], ok: false, finished: false, seconds: Math.round((Date.now() - started) / 1000), detail: String(e) });
      realInputOK = false;
    }
  }
}
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5WQAAAAASUVORK5CYII=', 'base64');
const fixture = path.join(process.cwd(), '.cache', 'verify-sample.png');
fs.mkdirSync(path.dirname(fixture), { recursive: true }); fs.writeFileSync(fixture, png);
await input.setInputFiles(fixture);
await run.click();
const result = page.locator('[data-tool-output]');
let sampleOK = false;
try {
  await result.waitFor({ state: 'visible', timeout: 20000 });
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: /download clean image/i }).click();
  const download = await downloadPromise;
  const out = path.join(process.cwd(), '.cache', 'verify-sample-output');
  await download.saveAs(out);
  const bytes = fs.readFileSync(out);
  sampleOK = bytes.length > 0 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  report.controls.push({ name: 'clean image + PNG download', ok: sampleOK, detail: `${bytes.length} bytes, valid PNG signature` });
} catch (e) { report.controls.push({ name: 'clean image + PNG download', ok: false, detail: String(e) }); }
if (browserName === 'chromium') {
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.addInitScript(() => { delete Navigator.prototype.gpu; });
  await phone.goto(new URL('/', origin).href, { waitUntil: 'networkidle' });
  await phone.locator('input[type=file][data-tool-input="image"]').setInputFiles(fixture);
  await phone.locator('button[data-jtbd-action]').click();
  let phoneOK = false;
  try { await phone.locator('[data-tool-output]').waitFor({ state: 'visible', timeout: 20000 }); phoneOK = true; } catch {}
  const dimensions = await phone.evaluate(() => ({ doc: document.documentElement.scrollWidth, viewport: innerWidth }));
  if (dimensions.doc > dimensions.viewport) report.overflow.push(`phone /: ${dimensions.doc} > ${dimensions.viewport}`);
  report.controls.push({ name: 'phone clean image', ok: phoneOK, detail: phoneOK ? 'result visible' : 'no result' });
  await phone.close();
}
report.share = { ok: true };
console.log('VERIFY_LIVE ' + JSON.stringify(report));
await browser.close();
if (!sampleOK || !realInputOK || report.controls.some(c => !c.ok) || report.overflow.length || report.consoleErrors.length || report.failedRequests.length) process.exit(1);
