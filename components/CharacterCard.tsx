import React from 'react';
import Link from 'next/link';
import type { Character } from '@/lib/process-data';
import { plainText } from '@/lib/text';
import { motion } from 'framer-motion';
import { roleMeta } from '@/lib/roles';
import { ArrowRight } from 'lucide-react';

type CharacterCardProps = {
  character: Character | null;
};

export function CharacterCard({ character }: CharacterCardProps) {
  if (!character) {
    return (
      <div className="w-full h-[500px] rounded-2xl panel flex items-center justify-center">
        <p className="text-2xl text-white/70">Select a character</p>
      </div>
    );
  }

  const r = roleMeta(character.role);

  return (
    <motion.div
      key={character.id}
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="panel relative w-full overflow-hidden"
      style={{ boxShadow: `0 30px 80px -40px ${r.hex}99, inset 0 1px 0 rgba(255,255,255,0.05)` }}
    >
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${r.hex}, #ffc53d)` }} />
      <div className="flex flex-col md:flex-row">
        <div
          className="relative w-full md:w-[36%] aspect-[4/3] md:aspect-auto md:min-h-[380px] overflow-hidden"
          style={{ background: `radial-gradient(circle at 50% 30%, ${r.hex}55, transparent 70%), #0d1020` }}
        >
          <img
            src={character.image}
            alt={character.name}
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink-950 via-ink-950/70 to-transparent p-5 pt-16">
            <p className="eyebrow">You got</p>
            <h2 className="headline text-5xl text-white drop-shadow">{character.name}</h2>
            {character.real_name !== character.name && <p className="text-base text-white/70">{character.real_name}</p>}
          </div>
        </div>

        <div className="p-5 sm:p-6 md:w-[64%]">
          <div className="mb-4 flex flex-wrap gap-2">
            <span className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wide ${r.soft}`}>
              {r.label}
            </span>
            {character.team.map((team) => (
              <span key={team} className="px-3 py-1 rounded-full border border-white/10 bg-white/5 text-white/75 text-xs font-medium">
                {team}
              </span>
            ))}
            <span className="px-3 py-1 rounded-full border border-white/10 bg-white/5 text-white/75 text-xs font-medium">
              Difficulty {character.difficulty}/5
            </span>
            <span className="px-3 py-1 rounded-full border border-white/10 bg-white/5 text-white/75 text-xs font-medium">
              {character.attack_type}
            </span>
          </div>

          <p className="text-white/75 mb-6 leading-relaxed">{plainText(character.description)}</p>

          <h3 className="font-display text-xl font-bold uppercase italic tracking-wide text-white mb-3">Abilities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {character.abilities.slice(0, 4).map((ability) => (
              <div key={ability.id} className="flex gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
                {ability.icon && (
                  <div className="w-11 h-11 flex-shrink-0 rounded-lg overflow-hidden bg-ink-950 p-1 ring-1 ring-white/10">
                    <img
                      src={ability.icon}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h4 className="font-semibold text-white leading-tight">{ability.name}</h4>
                  <p className={`text-[11px] font-bold uppercase tracking-wide ${r.text}`}>{ability.type}</p>
                  <p className="text-sm text-white/70 mt-1 leading-snug">{plainText(ability.description)}</p>
                </div>
              </div>
            ))}
          </div>

          <Link href={`/character/${character.slug}`} className="btn mt-5">
            Full {character.name} guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
