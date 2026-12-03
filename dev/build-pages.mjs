// Assembles the multi-page site from dev/site into the project root.
//   dev/site/partials/*.html  shared head, scene, header, footer
//   dev/site/pages/*.html     one file per page; the first line is a JSON settings comment:
//                             <!-- {"title": "...", "description": "...", "out": "about.html"} -->
// Usage: cd dev && npm run pages
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = fileURLToPath(new URL('./site/', import.meta.url));
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const part = name => readFileSync(join(SITE, 'partials', name), 'utf8');
const [ head, scene, header, footer ] = [ 'head.html', 'scene.html', 'header.html', 'footer.html' ].map(part);
const NAV = [ 'about', 'clients', 'experience', 'perspectives', 'writing', 'dharma', 'contact' ];

const pages = readdirSync(join(SITE, 'pages')).filter(f => f.endsWith('.html') && !f.startsWith('_'));
for (const file of pages) {
  const raw = readFileSync(join(SITE, 'pages', file), 'utf8');
  const m = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!m) throw new Error(`${file}: missing settings comment on the first line`);
  const cfg = JSON.parse(m[ 1 ]);
  const body = raw.slice(m[ 0 ].length);
  const out = cfg.out || file;
  const depth = out.split('/').length - 1;
  const vars = {
    root: '../'.repeat(depth),
    slug: cfg.slug || file.replace('.html', ''),
    lang: cfg.lang || 'en',
    title: cfg.title,
    description: cfg.description,
    ogType: cfg.ogType || 'website',
    extraHead: cfg.extraHead || '',
    sceneLayer: cfg.scene === false ? '' : scene,
  };
  let html = head + header + body + footer;
  html = html.replace(/\{\{cur:(\w+)\}\}/g, (_, k) => (k === cfg.nav ? ' aria-current="page"' : ''));
  // two passes so partials inserted via variables (scene) get their own variables filled
  for (let i = 0; i < 2; i++) html = html.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[ k ] : `{{${k}}}`));
  if (/\{\{\w+\}\}/.test(html)) throw new Error(`${file}: unfilled placeholder ${html.match(/\{\{\w+\}\}/)[ 0 ]}`);
  mkdirSync(dirname(join(ROOT, out)), { recursive: true });
  writeFileSync(join(ROOT, out), html);
  console.log(`built ${out}`);
}
if (!NAV.every(n => pages.includes(`${n}.html`))) console.warn('note: a nav page is missing from dev/site/pages');
