/** Small helpers that are safe to import from client components (no hero data). */

/** Ability descriptions in the feed carry markup like <Buff>Lifesteal</>. */
export function plainText(s: string): string {
  return s.replace(/<\/?[A-Za-z]*>/g, '').replace(/\s+/g, ' ').trim();
}
