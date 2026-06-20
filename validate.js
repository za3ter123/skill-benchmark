#!/usr/bin/env node
'use strict';
/*
 * skill-benchmark validator — deterministic, objective checks on Claude Code skills.
 * Scans a skills root (each skill is <root>/<name>/SKILL.md), scores each skill on
 * structural + quality criteria, and prints a table + writes results.json / RESULTS.md.
 *
 * Usage: node validate.js <skills-root> [name1 name2 ...]
 * No deps. Honest: every check is a concrete, reproducible PASS/WARN/FAIL.
 */
const fs = require('fs');
const path = require('path');

const MAX_LINES = 800;            // house cap for a single skill file
const MIN_DESC = 40;              // a real description, not a stub
const TRIGGER_HINTS = ['use when', 'use whenever', 'triggers', 'trigger', '"', 'when the user'];
// Decorative/"slop" emoji — NOT doc punctuation (→ ✓ • etc. are allowed in methodology docs).
const SLOP_EMOJI = /[\u{1F000}-\u{1FFFF}]|[✅❌✨⭐🔥🚀]/u;

function parseFrontmatter(text) {
  if (!text.startsWith('---')) return { ok: false };
  const end = text.indexOf('\n---', 3);
  if (end === -1) return { ok: false };
  const raw = text.slice(3, end).trim();
  const body = text.slice(end + 4).trim();
  const fields = {};
  let key = null;
  for (const line of raw.split('\n')) {
    const m = line.match(/^([a-zA-Z_][\w-]*):\s?(.*)$/);
    if (m) { key = m[1]; fields[key] = m[2]; }
    else if (key && /^\s+/.test(line)) { fields[key] += ' ' + line.trim(); } // folded scalar
  }
  return { ok: true, fields, body };
}

function checkSkill(name, dir) {
  const file = path.join(dir, 'SKILL.md');
  const checks = [];
  const add = (id, status, note) => checks.push({ id, status, note });

  if (!fs.existsSync(file)) { add('exists', 'FAIL', 'no SKILL.md'); return { name, checks, score: 0 }; }
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split('\n').length;
  const fm = parseFrontmatter(text);

  add('frontmatter_valid', fm.ok ? 'PASS' : 'FAIL', fm.ok ? '' : 'unparseable / missing --- block');
  const f = fm.fields || {};
  const desc = (f.description || '').replace(/^["'>|\s-]+/, '').trim();

  add('name_present', f.name ? 'PASS' : 'FAIL', f.name || '');
  add('name_matches_dir', f.name === name ? 'PASS' : 'FAIL', f.name === name ? '' : `name='${f.name}' dir='${name}'`);
  add('description_real', desc.length >= MIN_DESC ? 'PASS' : 'FAIL', `${desc.length} chars`);
  const hasTrig = TRIGGER_HINTS.some(t => desc.toLowerCase().includes(t));
  add('has_triggers', hasTrig ? 'PASS' : 'WARN', hasTrig ? '' : 'no explicit trigger phrasing in description');
  add('size_ok', (lines > 1 && lines <= MAX_LINES) ? 'PASS' : 'WARN', `${lines} lines (cap ${MAX_LINES})`);
  add('has_body', (fm.body || '').length > 200 ? 'PASS' : 'FAIL', `${(fm.body || '').length} body chars`);
  add('risk_declared', f.risk ? 'PASS' : 'WARN', f.risk || 'no risk field');

  const emoji = (fm.body || '').match(SLOP_EMOJI);
  add('no_slop_emoji', emoji ? 'WARN' : 'PASS', emoji ? `found ${emoji[0]}` : '');

  // wikilink resolution against the sibling skill set is filled in by the caller
  const links = [...text.matchAll(/\[\[([a-z0-9-]+)\]\]/g)].map(m => m[1]);
  return { name, checks, links, lines };
}

function score(s, allNames) {
  // resolve wikilinks now that we know all skill names (memories are allowed → WARN not FAIL)
  if (s.links && s.links.length) {
    const unresolved = s.links.filter(l => !allNames.has(l));
    s.checks.push({ id: 'wikilinks_resolve', status: unresolved.length ? 'WARN' : 'PASS',
      note: unresolved.length ? `unresolved within skill set: ${unresolved.join(', ')} (may be memories)` : `${s.links.length} ok` });
  }
  const pass = s.checks.filter(c => c.status === 'PASS').length;
  const warn = s.checks.filter(c => c.status === 'WARN').length;
  const fail = s.checks.filter(c => c.status === 'FAIL').length;
  const total = s.checks.length;
  s.pass = pass; s.warn = warn; s.fail = fail;
  s.score = Math.round(((pass + warn * 0.5) / total) * 100);
  s.verdict = fail > 0 ? 'FAIL' : (warn > 0 ? 'PASS-WITH-WARNINGS' : 'PASS');
  return s;
}

function main() {
  const root = process.argv[2];
  if (!root) { console.error('usage: node validate.js <skills-root> [names...]'); process.exit(1); }
  let names = process.argv.slice(3);
  if (!names.length) names = fs.readdirSync(root).filter(d => fs.existsSync(path.join(root, d, 'SKILL.md')));
  const allNames = new Set(names);
  const results = names.map(n => checkSkill(n, path.join(root, n))).map(s => score(s, allNames));

  // table
  const w = Math.max(...results.map(r => r.name.length), 8);
  console.log('\nSKILL'.padEnd(w + 2) + 'SCORE  VERDICT               P/W/F');
  console.log('-'.repeat(w + 2 + 36));
  for (const r of results) {
    console.log(r.name.padEnd(w + 2) + `${String(r.score).padStart(3)}%   ` +
      r.verdict.padEnd(22) + `${r.pass}/${r.warn}/${r.fail}`);
  }
  // detail: every non-PASS finding (the honest part)
  console.log('\nFindings (non-PASS):');
  let any = false;
  for (const r of results) for (const c of r.checks) if (c.status !== 'PASS') {
    console.log(`  [${c.status}] ${r.name}: ${c.id}${c.note ? ' — ' + c.note : ''}`); any = true;
  }
  if (!any) console.log('  (none)');

  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(results, null, 2));
  const md = ['# Benchmark results — deterministic tier\n',
    '| Skill | Score | Verdict | Pass/Warn/Fail |', '|---|---|---|---|',
    ...results.map(r => `| \`${r.name}\` | ${r.score}% | ${r.verdict} | ${r.pass}/${r.warn}/${r.fail} |`),
    '\n## Findings (non-PASS)\n',
    ...results.flatMap(r => r.checks.filter(c => c.status !== 'PASS')
      .map(c => `- **[${c.status}] ${r.name}** — ${c.id}${c.note ? ': ' + c.note : ''}`)) ];
  fs.writeFileSync(path.join(__dirname, 'RESULTS.md'), md.join('\n') + '\n');
  console.log(`\nwrote results.json + RESULTS.md`);
}
main();
