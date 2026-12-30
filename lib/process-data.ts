import { heroData } from '../app/data';
import heroAdditions from '../app/data/hero-additions.json';
import { plainText } from './text';

// app/data.ts is the raw dotgg feed, overwritten weekly. Read it through a loose type so a new or
// missing field in the feed never breaks the build, and normalise everything here.
type RawAbility = {
  id?: number | string;
  name?: string;
  type?: string;
  description?: string;
  icon?: string | null;
  transformation_id?: number;
  additional_fields?: unknown;
};
type RawMeta = Record<string, string | number | null | undefined>;
type RawHero = {
  id: string;
  name: string;
  real_name?: string;
  slug: string;
  role: string;
  team?: string[];
  difficulty?: string;
  attack_type?: string;
  description?: string;
  image?: string;
  image_square?: string;
  icon?: string;
  transformations?: { name?: string }[];
  abilities?: RawAbility[];
  meta?: RawMeta[] | null;
};

const rawHeroes = heroData as unknown as RawHero[];

/** The feed spells teams like "X_men" or "Guardiansofthegalaxy". */
const TEAM_NAMES: Record<string, string> = {
  x_men: 'X-Men',
  marvelknights: 'Marvel Knights',
  godsofasgard: 'Gods of Asgard',
  fantasticfour: 'Fantastic Four',
  midnightsons: 'Midnight Sons',
  guardiansofthegalaxy: 'Guardians of the Galaxy',
  agentsofatlas: 'Agents of Atlas',
  web_warriors: 'Web Warriors',
  immortalweapon: 'Immortal Weapon',
};
function prettyTeam(t: string): string {
  const raw = String(t);
  return TEAM_NAMES[raw.toLowerCase()] ?? raw.replace(/_/g, ' ').replace(/\b([a-z])/g, (m) => m.toUpperCase());
}

export const IMAGE_BASE = 'https://static.dotgg.gg/rivals/';
const img = (path: string) => `${IMAGE_BASE}${path}`;

export type Character = {
  id: string;
  name: string;
  real_name: string;
  slug: string;
  role: string;
  team: string[];
  difficulty: string;
  attack_type: string;
  /** Full portrait (big, ~300 KB). */
  image: string;
  /** Small square crop for thumbnails and the wheel (136px). */
  thumb: string;
  /** Head-and-shoulders cut-out on a transparent background (344px). */
  head: string;
  description: string;
  abilities: Ability[];
};

export type Ability = {
  id: number;
  name: string;
  type: string;
  description: string;
  icon: string | null;
  additional_fields?: Record<string, any>;
};

export function processHeroData(): Character[] {
  const processedHeroes = rawHeroes.map(hero => {
    // Get primary abilities from first transformation
    const abilities = hero.abilities?.filter(ability =>
      ability.transformation_id === 0 ||
      ability.transformation_id === 1
    ) || [];

    return {
      id: hero.id,
      name: hero.name,
      real_name: hero.real_name || hero.name,
      slug: hero.slug,
      role: hero.role,
      team: (hero.team || []).map(prettyTeam),
      difficulty: hero.difficulty || "1",
      attack_type: hero.attack_type || "Unknown",
      image: img(`characters/${hero.slug}-portrait.webp`),
      thumb: img(hero.image_square || `characters/${hero.slug}-square.webp`),
      head: img(hero.icon || `characters/${hero.slug}-headbig.webp`),
      description: hero.description || "",
      abilities: abilities.map(ability => {
        // Ensure all values in additional_fields are strings
        const processedFields: Record<string, string> = {};
        if (ability.additional_fields && typeof ability.additional_fields === 'object') {
          Object.entries(ability.additional_fields as Record<string, unknown>).forEach(([key, value]) => {
            processedFields[key] = String(value ?? '');
          });
        }

        return {
          id: Number(ability.id),
          name: ability.name || "Unknown Ability",
          type: ability.type || "",
          description: ability.description || "",
          icon: ability.icon ? img(ability.icon) : null,
          additional_fields: processedFields
        };
      })
    };
  });

  return processedHeroes;
}

export function groupCharactersByRole(characters: Character[]): Record<string, Character[]> {
  const roles: Record<string, Character[]> = {};

  characters.forEach(character => {
    if (!roles[character.role]) {
      roles[character.role] = [];
    }
    roles[character.role].push(character);
  });

  return roles;
}

export { plainText };

/** Strip a character down to what the roulette needs on the client (keeps the RSC payload small). */
export function toWheelCharacter(c: Character): Character {
  return {
    ...c,
    description: plainText(c.description),
    abilities: c.abilities.slice(0, 4).map(a => ({ ...a, description: plainText(a.description), additional_fields: undefined })),
  };
}

// ---------- Meta (win / pick / ban rates) ----------

export type HeroMeta = {
  /** Unix seconds of the snapshot. */
  date: number;
  rank: number | null;
  winrate: number | null;
  pickrate: number | null;
  banrate: number | null;
  /** "Upward" | "Downward" | "" */
  trend: string;
  /** Change in percentage points vs the previous period; null when there is no previous value. */
  winrateDelta: number | null;
  pickrateDelta: number | null;
  banrateDelta: number | null;
};

export type HeroWithMeta = {
  id: string;
  name: string;
  slug: string;
  role: string;
  thumb: string;
  meta: HeroMeta | null;
};

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

function delta(cur: unknown, prev: unknown): number | null {
  const c = num(cur), p = num(prev);
  // The feed writes 0.00 as "previous" for heroes that had no previous period.
  if (c === null || p === null || p === 0) return null;
  return Math.round((c - p) * 100) / 100;
}

/** The snapshot with the largest date, or null when the hero has none. */
export function currentMeta(meta: RawMeta[] | null | undefined): HeroMeta | null {
  if (!Array.isArray(meta) || meta.length === 0) return null;
  let best: RawMeta | null = null;
  for (const m of meta) {
    if (!m || num(m.date) === null) continue;
    if (!best || (num(m.date) as number) > (num(best.date) as number)) best = m;
  }
  if (!best) return null;
  return {
    date: num(best.date) as number,
    rank: num(best.rank),
    winrate: num(best.winrate),
    pickrate: num(best.pickrate),
    banrate: num(best.banrate),
    trend: String(best.usage_trend ?? ''),
    winrateDelta: delta(best.winrate, best.winrate_prev),
    pickrateDelta: delta(best.pickrate, best.pickrate_prev),
    banrateDelta: delta(best.banrate, best.banrate_prev),
  };
}

export function heroMetaList(): HeroWithMeta[] {
  return rawHeroes.map(h => ({
    id: h.id,
    name: h.name,
    slug: h.slug,
    role: h.role,
    thumb: img(h.image_square || `characters/${h.slug}-square.webp`),
    meta: currentMeta(h.meta),
  }));
}

export function metaForSlug(slug: string): HeroMeta | null {
  const h = rawHeroes.find(x => x.slug === slug);
  return h ? currentMeta(h.meta) : null;
}

/** Latest snapshot date across all heroes (unix seconds), or null. */
export function latestMetaDate(list: HeroWithMeta[] = heroMetaList()): number | null {
  let d: number | null = null;
  for (const h of list) if (h.meta && (d === null || h.meta.date > d)) d = h.meta.date;
  return d;
}

// ---------- New heroes ----------

export type HeroAddition = { id: string; slug: string; name: string; role: string; added: string };

export const NEW_HERO_DAYS = 21;

export function heroAdditionsList(): HeroAddition[] {
  return (heroAdditions as HeroAddition[]).filter(a => a && a.slug && a.added);
}

// ---------- Quiz ----------

export type QuizAbility = {
  key: string;
  name: string;
  type: string;
  icon: string;
  heroId: string;
};

export type QuizHero = { id: string; name: string; slug: string; role: string; thumb: string };

/** Words that would give the hero away: name, real name and transformation names. */
function giveaways(h: RawHero): string[] {
  const words = new Set<string>();
  const add = (s?: string) => {
    if (!s) return;
    words.add(s.toLowerCase());
    for (const w of s.toLowerCase().split(/[^a-z0-9]+/)) if (w.length >= 4 && !['the', 'god', 'land', 'with'].includes(w)) words.add(w);
  };
  add(h.name);
  add(h.real_name);
  for (const t of h.transformations || []) add(t.name);
  return [...words];
}

const STOP = new Set(['the', 'and', 'for', 'out', 'off', 'all', 'one', 'with', 'from', 'into', 'over', 'this', 'that', 'your', 'mode', 'shot', 'blast', 'strike', 'attack']);

export function quizPool(): { heroes: QuizHero[]; abilities: QuizAbility[] } {
  const heroes: QuizHero[] = [];
  const abilities: QuizAbility[] = [];
  for (const h of rawHeroes) {
    heroes.push({ id: h.id, name: h.name, slug: h.slug, role: h.role, thumb: img(h.image_square || `characters/${h.slug}-square.webp`) });
    const bad = giveaways(h);
    const compact = [h.name, h.real_name || ''].map(n => n.toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean);
    const seenIcon = new Set<string>();
    const seenName = new Set<string>();
    for (const a of h.abilities || []) {
      if (!a.icon || !a.name) continue;
      const name = a.name.trim();
      const lower = name.toLowerCase();
      if (bad.some(w => lower.includes(w))) continue;
      // ...and the other way round: "Let the Devil Out" gives away Daredevil
      if (lower.split(/[^a-z0-9]+/).some(w => w.length >= 3 && !STOP.has(w) && compact.some(c => c.includes(w)))) continue;
      if (seenIcon.has(a.icon) || seenName.has(lower)) continue;
      // Variants like "Headshot! - Duelist Upgraded" are noise (and name a role)
      if (name.includes(' - ')) continue;
      seenIcon.add(a.icon);
      seenName.add(lower);
      abilities.push({ key: `${h.id}-${a.id ?? abilities.length}`, name, type: a.type || '', icon: img(a.icon), heroId: h.id });
    }
  }
  // An ability name two heroes share (e.g. "Wall Crawl") would have two right answers
  const owners = new Map<string, Set<string>>();
  for (const a of abilities) owners.set(a.name.toLowerCase(), (owners.get(a.name.toLowerCase()) || new Set()).add(a.heroId));
  return { heroes, abilities: abilities.filter(a => owners.get(a.name.toLowerCase())!.size === 1) };
}
