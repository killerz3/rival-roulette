import React from 'react';
import { roleMeta } from '@/lib/roles';

type RoleSelectorProps = {
  roles: string[];
  selectedRole: string;
  onRoleChange: (role: string) => void;
};

export function RoleSelector({ roles, selectedRole, onRoleChange }: RoleSelectorProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2 font-display text-[15px] font-bold uppercase italic tracking-wide transition-all duration-200';
  return (
    <div className="flex flex-wrap justify-center items-center pb-8 pt-2 gap-2 sm:gap-3" role="group" aria-label="Filter by role">
      <button
        key="ALL"
        type="button"
        aria-pressed={selectedRole === 'ALL'}
        onClick={() => onRoleChange('ALL')}
        className={`${base} min-w-[150px] ${
          selectedRole === 'ALL'
            ? 'border-gold bg-gold text-ink-950 shadow-[0_0_24px_-6px_rgba(255,197,61,0.8)]'
            : 'border-white/10 bg-ink-800/80 text-white/80 hover:border-white/25 hover:text-white'
        }`}
      >
        All Characters
      </button>

      {roles.map((role) => {
        const r = roleMeta(role);
        const active = selectedRole === role;
        return (
          <button
            key={role}
            type="button"
            aria-pressed={active}
            onClick={() => onRoleChange(role)}
            className={`${base} min-w-[120px] ${active ? 'text-ink-950' : 'border-white/10 bg-ink-800/80 text-white/80 hover:border-white/25 hover:text-white'}`}
            style={active ? { background: r.hex, borderColor: r.hex, boxShadow: `0 0 24px -6px ${r.hex}` } : undefined}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: active ? '#05060c' : r.hex }} />
            {role}
          </button>
        );
      })}
    </div>
  );
}
