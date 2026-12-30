// Hero rates and tier lists from app/data/meta.json: the raw snapshot feed marvelrivals.gg/meta uses,
// refreshed daily by scripts/refresh-heroes.mjs. Never hand-edited, so every field is treated as optional.
import metaFeed from '../app/data/meta.json';
import { processHeroData } from './process-data';

type Dict = Record<string, unknown>;
const feed = metaFeed as unknown as Dict;

const obj = (v: unknown): Dict => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Dict) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : typeof v === 'number' ? String(v) : null);
const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export type Rate = { pick: number | null; win: number | null; ban: number | null };
export type Option = { id: string; label: string };
export type Tier = string;

export type MetaHero = {
  id: string;
  slug: string;
  name: string;
  role: string;
  thumb: string;
  /** keyed by "<mode>.<rank>.<platform>" */
  rates: Record<string, Rate>;
  /** Tier in the main ("all") list, if graded */
  tier: Tier | null;
};

export type TierRow = { id: string; slug: string; name: string; role: string | null; thumb: string | null; tier: Tier; prev: Tier | null; score: number | null; win: number | null; pick: number | null; ban: number | null; n: number | null };

export type TierList = {
  id: string;
  /** Uppercase role key (VANGUARD...) or null for all heroes */
  role: string | null;
  /** "Grandmaster and above" etc. */
  band: string | null;
  bandShort: string | null;
  bandKey: string | null;
  rows: TierRow[];
};

export type Source = { label: string; url: string | null; asOf: string | null; period: string | null; stale: boolean };

export type MetaSnapshot = {
  generatedAt: number | null;
  dims: { mode: Option[]; rank: Option[]; platform: Option[] };
  slices: string[];
  defaultSlice: { mode: string; rank: string; platform: string };
  heroes: MetaHero[];
  tier: {
    season: string | null;
    asOf: string | null;
    ladder: Tier[];
    breaks: Record<string, number>;
    explainer: string | null;
    lists: TierList[];
  };
  sources: { netease: Source | null; rivalsmeta: Source | null };
};

function options(dims: unknown[], key: string, fallback: Option[]): Option[] {
  const d = dims.map(obj).find(x => x.key === key);
  const opts = arr(d?.options).map(obj).map(o => ({ id: str(o.id) ?? '', label: str(o.label) ?? str(o.id) ?? '' })).filter(o => o.id);
  return opts.length ? opts : fallback;
}

function source(sources: unknown[], key: string): Source | null {
  const s = sources.map(obj).find(x => x.key === key);
  if (!s) return null;
  return { label: str(s.label) ?? key, url: str(s.url), asOf: str(s.as_of), period: str(s.period), stale: s.stale === true };
}

const roleKey = (r: unknown) => (str(r) ? String(r).toUpperCase() : null);

/** One plain sentence on how tiers are scored, built from the numbers in the feed. */
function explainer(t: Dict, ladder: Tier[], breaks: Record<string, number>): string | null {
  const weight = num(t.pick_weight), cap = num(t.bonus_cap);
  const lines = ladder.filter(l => breaks[l] !== undefined).map(l => `${l} ${breaks[l]}+`);
  const last = ladder[ladder.length - 1];
  if (weight !== null && lines.length) {
    const capText = cap !== null ? ` (at most ${cap} either way)` : '';
    return `Score = win rate at those ranks, plus ${weight} points each time a hero's pick rate doubles against a typical hero of its role, minus ${weight} each time it halves${capText}. ${lines.join(', ')}${last && breaks[last] === undefined ? `, ${last} below` : ''}.`;
  }
  const basis = str(t.basis);
  if (!basis) return null;
  return basis.length > 220 ? basis.slice(0, 217).replace(/\s+\S*$/, '') + '…' : basis;
}

let cached: MetaSnapshot | null = null;

export function metaSnapshot(): MetaSnapshot {
  if (cached) return cached;
  const ours = processHeroData();
  const bySlug = new Map(ours.map(c => [c.slug, c]));
  const byId = new Map(ours.map(c => [String(c.id), c]));
  const find = (slug: unknown, id: unknown) => bySlug.get(String(slug ?? '')) ?? byId.get(String(id ?? ''));

  const method = obj(feed.method);
  const ratesCfg = obj(method.rates);
  const dims = arr(ratesCfg.dims);
  const def = obj(ratesCfg.default);
  const sources = arr(ratesCfg.sources);
  const t = obj(feed.tierlists);

  const ladder = arr(t.ladder).map(str).filter((x): x is string => !!x);
  const breaks: Record<string, number> = {};
  for (const [k, v] of Object.entries(obj(t.breaks))) if (num(v) !== null) breaks[k] = num(v)!;
  const bands = obj(t.bands);

  const lists: TierList[] = arr(t.lists)
    .map(obj)
    .filter(l => (str(l.kind) ?? 'heroes') === 'heroes')
    .map(l => {
      const band = obj(bands[str(l.band) ?? '']);
      return {
        id: str(l.id) ?? 'list',
        role: roleKey(l.role),
        band: str(band.label),
        bandShort: str(band.short) ?? str(band.label),
        bandKey: str(l.band),
        rows: arr(l.rows)
          .map(obj)
          .map(r => {
            const c = find(r.slug, r.id);
            return {
              id: str(r.id) ?? str(r.slug) ?? '',
              slug: c?.slug ?? str(r.slug) ?? '',
              name: c?.name ?? str(r.name) ?? '',
              role: c?.role ?? null,
              thumb: c?.thumb ?? null,
              tier: str(r.tier) ?? '',
              prev: str(r.prev),
              score: num(r.score),
              win: num(r.win),
              pick: num(r.pick),
              ban: num(r.ban),
              n: num(r.n),
            };
          })
          .filter(r => r.tier && r.slug),
      };
    })
    .filter(l => l.rows.length > 0);

  const mainList = lists.find(l => l.id === 'all') ?? lists.find(l => !l.role) ?? null;
  const tierOf = new Map(mainList?.rows.map(r => [r.slug, r.tier]) ?? []);

  const archetypes = arr(feed.archetypes).map(obj);
  const heroes: MetaHero[] = ours.map(c => {
    const a = archetypes.find(x => str(x.slug) === c.slug) ?? archetypes.find(x => str(x.resource_id) === String(c.id));
    const rates: Record<string, Rate> = {};
    for (const [k, v] of Object.entries(obj(a?.rates))) {
      const r = obj(v);
      rates[k] = { pick: num(r.pick), win: num(r.win), ban: num(r.ban) };
    }
    return { id: String(c.id), slug: c.slug, name: c.name, role: c.role, thumb: c.thumb, rates, tier: tierOf.get(c.slug) ?? null };
  });

  const slices = arr(ratesCfg.slices).map(str).filter((x): x is string => !!x);
  const allSlices = slices.length ? slices : [...new Set(heroes.flatMap(h => Object.keys(h.rates)))].sort();

  cached = {
    generatedAt: num(feed.generated_at),
    dims: {
      mode: options(dims, 'mode', [{ id: 'competitive', label: 'Competitive' }, { id: 'quickplay', label: 'Quick Play' }]),
      rank: options(dims, 'rank', [{ id: 'all', label: 'All ranks' }]),
      platform: options(dims, 'platform', [{ id: 'pc', label: 'PC' }, { id: 'console', label: 'Console' }]),
    },
    slices: allSlices,
    defaultSlice: { mode: str(def.mode) ?? 'competitive', rank: str(def.rank) ?? 'all', platform: str(def.platform) ?? 'pc' },
    heroes,
    tier: { season: str(t.season), asOf: str(t.as_of), ladder: ladder.length ? ladder : ['S', 'A', 'B', 'C'], breaks, explainer: explainer(t, ladder, breaks), lists },
    sources: { netease: source(sources, 'netease'), rivalsmeta: source(sources, 'rivalsmeta') },
  };
  return cached;
}

/** What a hero page shows: main-list tier (and movement) plus default-slice rates. */
export function heroMeta(slug: string) {
  const m = metaSnapshot();
  const h = m.heroes.find(x => x.slug === slug);
  const d = m.defaultSlice;
  const main = m.tier.lists.find(l => l.id === 'all') ?? m.tier.lists.find(l => !l.role);
  const row = main?.rows.find(r => r.slug === slug) ?? null;
  return {
    rate: h?.rates[`${d.mode}.${d.rank}.${d.platform}`] ?? null,
    sliceLabel: [m.dims.mode.find(o => o.id === d.mode)?.label, m.dims.rank.find(o => o.id === d.rank)?.label, m.dims.platform.find(o => o.id === d.platform)?.label].filter(Boolean).join(' · '),
    tier: row?.tier ?? null,
    prev: row?.prev ?? null,
    band: main?.band ?? null,
    season: m.tier.season,
    sources: m.sources,
  };
}

/** "2026-12-29" -> "Dec 29, 2026" (UTC, so it never shifts a day). */
export function fmtDay(iso: string | null, month: 'short' | 'long' = 'short'): string | null {
  if (!iso) return null;
  const t = Date.parse(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(t)) return iso;
  return new Date(t).toLocaleDateString('en-US', { month, day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export const MARVELRIVALS_GG = 'https://marvelrivals.gg/meta';
