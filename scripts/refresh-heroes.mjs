#!/usr/bin/env node
// Weekly hero refresh. Fetches the hero list marvelrivals.gg uses and writes the response, unchanged,
// into app/data.ts. New heroes are also logged in app/data/hero-additions.json, which drives the
// "new hero" banner. Run: node scripts/refresh-heroes.mjs   (exit 0 always; prints what changed)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const FEED = 'https://api.dotgg.gg/cgfw/getgacha?game=rivals&type=heroes';
const META_FEED = 'https://api.dotgg.gg/cgfw/getmetasnapshot?game=rivals&window=30d&format=all';
const DATA = new URL('../app/data.ts', import.meta.url);
const ADDED = new URL('../app/data/hero-additions.json', import.meta.url);

const res = await fetch(FEED, { headers: { 'user-agent': 'Mozilla/5.0 (rival-roulette weekly refresh)', accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
if (!res.ok) throw new Error(`feed answered ${res.status}`);
const raw = (await res.text()).trim();
const heroes = JSON.parse(raw);

// Refuse anything that looks broken, so a bad day at the source never empties the site.
const old = readFileSync(DATA, 'utf8');
const oldList = (() => { try { return JSON.parse(old.slice(old.indexOf('['), old.lastIndexOf(']') + 1)); } catch { return []; } })();
const oldIds = new Set(oldList.map((h) => h.id));
if (!Array.isArray(heroes) || heroes.length < 40) throw new Error(`feed has ${heroes?.length} heroes, expected at least 40`);
for (const h of heroes) if (!h.id || !h.name || !h.slug || !h.role) throw new Error(`hero without id/name/slug/role: ${JSON.stringify(h).slice(0, 120)}`);
if (oldIds.size && heroes.length < oldIds.size - 2) throw new Error(`feed has ${heroes.length} heroes, site has ${oldIds.size}: refusing to drop that many`);

// The meta snapshot (pick, win, ban rates and tier list) is saved exactly as the feed sends it.
const META = new URL('../app/data/meta.json', import.meta.url);
const metaRes = await fetch(META_FEED, { headers: { 'user-agent': 'Mozilla/5.0 (rival-roulette refresh)', accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
if (metaRes.ok) {
  const metaRaw = (await metaRes.text()).trim(); const m = JSON.parse(metaRaw);
  if (Array.isArray(m.archetypes) && m.archetypes.length >= 40 && m.generated_at) {
    const prev = existsSync(META) ? readFileSync(META, 'utf8') : '';
    if (prev.trim() !== metaRaw) { writeFileSync(META, metaRaw + '\n'); console.log(`meta updated: ${new Date(m.generated_at * 1000).toISOString().slice(0, 10)}`); }
  } else console.log('meta feed looks wrong, kept the old one');
} else console.log(`meta feed answered ${metaRes.status}, kept the old one`);

const next = `export const heroData = ${raw};\n`;
if (next === old) { console.log('heroes: no change'); process.exit(0); }
writeFileSync(DATA, next);

const added = existsSync(ADDED) ? JSON.parse(readFileSync(ADDED, 'utf8')) : [];
const today = new Date().toISOString().slice(0, 10);
const fresh = oldIds.size ? heroes.filter((h) => !oldIds.has(h.id) && !added.some((a) => a.id === h.id)) : [];
for (const h of fresh) added.push({ id: h.id, slug: h.slug, name: h.name, role: h.role, added: today });
writeFileSync(ADDED, JSON.stringify(added, null, 2) + '\n');
console.log(`updated: ${heroes.length} heroes${fresh.length ? `, new: ${fresh.map((h) => h.name).join(', ')}` : ''}`);
