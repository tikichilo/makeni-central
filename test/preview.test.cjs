// Local smoke tests. No live database, credentials or SMTP server needed.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const app = require('../preview.cjs');
let server;
let base;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => { server?.close(); });
const root = path.join(__dirname, '..', 'public');

test('all page templates and local linked assets are present', async () => {
  const pages = fs.readdirSync(root, {recursive:true}).filter(p => p.endsWith('.html'));
  assert.ok(pages.length >= 27);
  for (const name of pages) {
    const url = new URL('/'+name.split(path.sep).join('/'), base);
    const response = await fetch(url);
    assert.equal(response.status, 200, name);
    const html = await response.text();
    assert.match(html, /<title>.+<\/title>/i, name);
    for (const match of html.matchAll(/<(?:script|img|link|source|video|a)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)) {
      const ref = match[1];
      if (ref.startsWith("' +")) continue; // dynamically composed list item
      if (ref.includes('${') || ref.startsWith('#')) continue;
      const u = new URL(ref, url);
      if (u.origin !== base || !path.extname(u.pathname)) continue;
      assert.ok(fs.existsSync(path.join(root,decodeURIComponent(u.pathname))), name+' links to '+ref);
    }
  }
});

test('preview rejects writes and does not serve application source', async () => {
  const r = await fetch(base+'/api/visits', {method:'POST'});
  assert.equal(r.status, 503);
  assert.match((await r.json()).error, /preview/);
  for (const file of ['/.env','/server.js','/package.json']) {
    assert.equal((await fetch(base+file)).status, 404);
  }
});

test('preview reports that live Facebook sermons are unavailable', async () => {
  const response = await fetch(base+'/api/sermons');
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'PREVIEW');
});

test('search links point to existing pages and sections', async () => {
  const directory = await (await fetch(base+'/assets/directory.json')).json();
  assert.ok(directory.length >= 27);
  for (const [label, ref] of directory) {
    const [file, id] = ref.split('#');
    const html = fs.readFileSync(path.join(root,file),'utf8');
    if (id && !['visit','sermon'].includes(id)) assert.ok(html.includes('id="'+id+'"'),label);
  }
});
test('preview leaves gallery and lesson fallback content available', async () => {
  assert.deepEqual(await (await fetch(base+'/api/gallery')).json(), []);
  assert.deepEqual(await (await fetch(base+'/api/daily-lesson')).json(), {});
  const html = await (await fetch(base)).text();
  for (const marker of ['hero-slideshow','gallery-grid','visit-modal','cal-ics-btn','assets/home.js']) {
    assert.ok(html.includes(marker), marker);
  }
});
