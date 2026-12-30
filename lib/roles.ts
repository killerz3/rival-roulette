/** One place for role names and colours, so every page agrees. Class names are written out in full for Tailwind. */
export type RoleKey = 'VANGUARD' | 'DUELIST' | 'STRATEGIST';

export const ROLE_ORDER: RoleKey[] = ['VANGUARD', 'DUELIST', 'STRATEGIST'];

export const ROLE_META: Record<RoleKey, { label: string; hex: string; text: string; bg: string; border: string; ring: string; soft: string }> = {
  VANGUARD: { label: 'Vanguard', hex: '#4ea8ff', text: 'text-vanguard', bg: 'bg-vanguard', border: 'border-vanguard', ring: 'ring-vanguard', soft: 'bg-vanguard/15 text-vanguard border-vanguard/30' },
  DUELIST: { label: 'Duelist', hex: '#ff5a6e', text: 'text-duelist', bg: 'bg-duelist', border: 'border-duelist', ring: 'ring-duelist', soft: 'bg-duelist/15 text-duelist border-duelist/30' },
  STRATEGIST: { label: 'Strategist', hex: '#3ddc97', text: 'text-strategist', bg: 'bg-strategist', border: 'border-strategist', ring: 'ring-strategist', soft: 'bg-strategist/15 text-strategist border-strategist/30' },
};

const FALLBACK = { label: 'Hero', hex: '#ffc53d', text: 'text-gold', bg: 'bg-gold', border: 'border-gold', ring: 'ring-gold', soft: 'bg-gold/15 text-gold border-gold/30' };

export function roleMeta(role: string) {
  return ROLE_META[role as RoleKey] ?? { ...FALLBACK, label: role.charAt(0) + role.slice(1).toLowerCase() };
}

export function sortRoles(roles: string[]): string[] {
  return [...roles].sort((a, b) => {
    const ia = ROLE_ORDER.indexOf(a as RoleKey), ib = ROLE_ORDER.indexOf(b as RoleKey);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}
