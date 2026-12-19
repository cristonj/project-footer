import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CreatorProjects } from './index.js';

test('future projects join the shared list and can be the local site', () => {
  const html = renderToStaticMarkup(h(CreatorProjects, {
    currentProject: 'new-project', homeHref: '/home/',
    extraProjects: [{ id: 'new-project', name: 'New Project', href: 'https://example.com/', logo: h('svg', { 'data-original-svg': true }) }],
  }));
  assert(html.includes('href="/home/"'));
  assert(html.includes('data-original-svg'));
  assert(html.indexOf('data-project="new-project"') < html.indexOf('cj-projects__credit'));
  assert(html.includes('data-project="vibe"'));
});

// Shared consumer contract: the current site's home stays local; other projects
// keep canonical destinations, and host-specific content can be composed below.
test('host configuration preserves local home, project order, overrides and footer content', () => {
  const html = renderToStaticMarkup(h(CreatorProjects, {
    currentProject: 'mtw', homeHref: '/es/', projectIds: ['lacuna', 'mtw'],
    projectOverrides: { lacuna: { href: 'https://example.com/', name: 'Preview Lacuna' } },
    createdBy: 'Creado por', logos: { mtw: h('svg', { 'data-custom-logo': true }) },
  }, h('a', { href: '/privacy/' }, 'Privacy')));
  assert(html.includes('href="/es/"'));
  assert(html.includes('href="https://example.com/"'));
  assert(html.indexOf('data-project="mtw"') < html.indexOf('cj-projects__credit'));
  assert(html.indexOf('data-project="lacuna"') > html.indexOf('cj-projects__credit'));
  assert(!html.includes('data-project="vibe"'));
  assert(html.includes('data-custom-logo'));
  assert(html.includes('Creado por'));
  assert(html.includes('href="/privacy/"'));
  assert(!html.includes('<footer'));
});

// Light hosts switch wordmarks with CSS before paint, so both must be in the markup.
test('ChatRPE renders both wordmarks unless the host supplies its own logo', () => {
  const both = renderToStaticMarkup(h(CreatorProjects, { projectIds: ['chatrpe'] }));
  assert(both.includes('cj-projects__asset--chatrpe"'));
  assert(both.includes('cj-projects__asset--chatrpeOutlined"'));
  const custom = renderToStaticMarkup(h(CreatorProjects, { projectIds: ['chatrpe'], logos: { chatrpe: h('svg', { 'data-custom-logo': true }) } }));
  assert(custom.includes('data-custom-logo'));
  assert(!custom.includes('cj-projects__asset--chatrpe'));
});

const twoFooters = () => renderToStaticMarkup(h('div', null,
  h(CreatorProjects, { currentProject: 'mtw' }), h(CreatorProjects, { currentProject: 'mtw' })),
{ identifierPrefix: 'host:tab.' });
const matches = (text, pattern) => [...text.matchAll(pattern)].map(match => match[1]);

test('two footers on one page never share SVG ids, and each resolves its own', () => {
  const html = twoFooters();
  const ids = matches(html, /\sid="([^"]*)"/g);
  // Vibe has six gradients; Lacuna has one gradient and its reused lettering.
  assert.equal(ids.length, 16);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^cj-[A-Za-z0-9_-]+$/);

  const svgs = matches(html, /(<svg\b[\s\S]*?<\/svg>)/g);
  assert.equal(svgs.length, 10);
  let total = 0;
  for (const svg of svgs) {
    const own = new Set(matches(svg, /\sid="([^"]*)"/g));
    const refs = [...matches(svg, /url\(\s*["']?#([^"')]+)/g), ...matches(svg, /href=["']#([^"']+)/g)];
    for (const ref of refs) assert(own.has(ref), `${ref} must resolve inside its own SVG`);
    assert.deepEqual(new Set(refs), own);
    total += refs.length;
  }
  // Per footer: 13 gradient uses in Vibe, then three <use> and one gradient in Lacuna.
  assert.equal(total, 34);
});

test('wordmarks keep their brand colors and only neutral ink follows the host', () => {
  const asset = name => renderToStaticMarkup(h(CreatorProjects, { projectIds: [name] }));
  const mtw = asset('mtw');
  assert.equal(matches(mtw, /(fill="currentColor")/g).length, 14);
  assert.equal(matches(mtw, /(fill="#9765fa")/g).length, 8);
  assert(!mtw.includes('#f4f6ff'));

  const lacuna = asset('lacuna');
  assert(!lacuna.includes('currentColor'));
  for (const color of ['#444444', '#181818', '#080808', '#575757', '#ababab']) assert(lacuna.includes(color), color);

  const vibe = asset('vibe');
  for (const color of ['#a567ff', '#ff3d93', '#ffa119']) assert(vibe.includes(color), color);
  assert.equal(matches(vibe, /(fill="currentColor")/g).length, 2);
});

test('the Lacuna wordmark has a pale plate that survives dark and forced-color hosts', () => {
  const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.cj-projects \.cj-projects__asset--lacuna \{[^}]*box-sizing:border-box;[^}]*padding:[^}]*background:#f4f2ed;/);
  assert.match(css, /\.cj-projects__asset--lacuna svg \{ forced-color-adjust:none;/);
});
test('outlined ChatRPE letters keep their contrast in forced colors', () => {
  const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.cj-projects__asset--chatrpeOutlined svg \{ forced-color-adjust:none;/);
});
