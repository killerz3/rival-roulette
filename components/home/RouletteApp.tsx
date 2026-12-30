"use client";

import { useState, useEffect, useRef } from "react";
import type { Character } from "@/lib/process-data";
import { sortRoles } from "@/lib/roles";
import { CharacterWheel } from "@/components/CharacterWheel";
import { CharacterCard } from "@/components/CharacterCard";
import { RoleSelector } from "@/components/RoleSelector";
import { CustomCharacterFilter } from "@/components/CustomCharacterFilter";
import { X } from "lucide-react";

/**
 * The roulette. Supports links like /?role=duelist or /?heroes=slug,slug&from=Top%20meta%20picks
 * (used by the Meta page) to start with a filter applied.
 */
export function RouletteApp({ characters }: { characters: Character[] }) {
  const [roles] = useState<string[]>(() => sortRoles([...new Set(characters.map(c => c.role))]));
  const [selectedRole, setSelectedRole] = useState<string>("ALL");
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [selectedCharacters, setSelectedCharacters] = useState<Set<string>>(() => new Set(characters.map(char => char.id)));
  const [useCustomFilter, setUseCustomFilter] = useState(false);
  const [preset, setPreset] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Bring the result card into view on small screens, where it lands below the fold
  useEffect(() => {
    if (!selectedCharacter || !resultRef.current) return;
    const t = window.setTimeout(() => {
      const box = resultRef.current?.getBoundingClientRect();
      if (box && box.top > window.innerHeight - 120) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollBy({ top: box.top - window.innerHeight * 0.35, behavior: reduce ? "auto" : "smooth" });
      }
    }, 650);
    return () => window.clearTimeout(t);
  }, [selectedCharacter]);

  // Filters from the query string
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const role = q.get("role")?.toUpperCase();
    const heroes = q.get("heroes");
    if (heroes) {
      const slugs = new Set(heroes.split(",").map(s => s.trim().toLowerCase()).filter(Boolean));
      const ids = characters.filter(c => slugs.has(c.slug)).map(c => c.id);
      if (ids.length > 0) {
        setSelectedCharacters(new Set(ids));
        setUseCustomFilter(true);
        setPreset(q.get("from")?.slice(0, 60) || `${ids.length} chosen heroes`);
        return;
      }
    }
    if (role && roles.includes(role)) setSelectedRole(role);
  }, [characters, roles]);

  const handleCharacterSelect = (character: Character) => {
    setSelectedCharacter(character);
  };

  const handleCharacterToggle = (characterId: string) => {
    setSelectedCharacters(prev => {
      const newSet = new Set(prev);
      if (newSet.has(characterId)) {
        newSet.delete(characterId);
      } else {
        newSet.add(characterId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    setSelectedCharacters(new Set(characters.map(char => char.id)));
  };

  const handleDeselectAll = () => {
    setSelectedCharacters(new Set());
  };

  const handleRoleToggle = (role: string) => {
    const roleCharacters = characters.filter(char => char.role === role);
    const allSelected = roleCharacters.every(char => selectedCharacters.has(char.id));

    if (allSelected) {
      // Deselect all characters in this role
      roleCharacters.forEach(char => {
        if (selectedCharacters.has(char.id)) {
          handleCharacterToggle(char.id);
        }
      });
    } else {
      // Select all characters in this role
      roleCharacters.forEach(char => {
        if (!selectedCharacters.has(char.id)) {
          handleCharacterToggle(char.id);
        }
      });
    }
  };

  const clearPreset = () => {
    setPreset(null);
    handleSelectAll();
    window.history.replaceState(null, "", window.location.pathname);
  };

  const segment = (active: boolean) =>
    `px-5 py-2 rounded-full text-sm font-semibold transition-all ${
      active ? "bg-white text-ink-950 shadow-[0_2px_12px_rgba(255,255,255,0.2)]" : "text-white/70 hover:text-white"
    }`;

  return (
    <>
      {/* Filter Mode Toggle */}
      <div className="flex justify-center mb-6">
        <div className="flex rounded-full border border-white/10 bg-ink-800/80 p-1" role="tablist" aria-label="Filter mode">
          <button type="button" role="tab" aria-selected={!useCustomFilter} onClick={() => setUseCustomFilter(false)} className={segment(!useCustomFilter)}>
            Role Filter
          </button>
          <button type="button" role="tab" aria-selected={useCustomFilter} onClick={() => setUseCustomFilter(true)} className={segment(useCustomFilter)}>
            Custom Filter
          </button>
        </div>
      </div>

      {preset && useCustomFilter && (
        <div className="mx-auto mb-4 flex w-fit max-w-full items-center gap-2 rounded-full border border-gold/40 bg-gold/10 py-1 pl-4 pr-1 text-sm text-gold">
          <span className="truncate">Spinning from: <strong>{preset}</strong></span>
          <button type="button" onClick={clearPreset} className="rounded-full p-1.5 hover:bg-gold/20" aria-label="Clear and use all heroes">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {!useCustomFilter ? (
        <RoleSelector
          roles={roles}
          selectedRole={selectedRole}
          onRoleChange={setSelectedRole}
        />
      ) : (
        <CustomCharacterFilter
          characters={characters}
          selectedCharacters={selectedCharacters}
          onCharacterToggle={handleCharacterToggle}
          onRoleToggle={handleRoleToggle}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
        />
      )}

      <div className="mb-8">
        <CharacterWheel
          characters={characters}
          onSelect={handleCharacterSelect}
          filterRole={useCustomFilter ? undefined : selectedRole}
          customFilter={useCustomFilter ? selectedCharacters : undefined}
        />
      </div>

      {selectedCharacter && (
        <div ref={resultRef} className="mb-8 scroll-mt-20">
          <CharacterCard character={selectedCharacter} />
        </div>
      )}
    </>
  );
}
