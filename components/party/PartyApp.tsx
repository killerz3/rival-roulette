"use client";

import { useState } from "react";
import { type Character } from "@/lib/process-data";
import { PartyWheel } from "@/components/PartyWheel";
import { CustomCharacterFilter } from "@/components/CustomCharacterFilter";

export function PartyApp({ characters }: { characters: Character[] }) {
  const [numberOfPlayers, setNumberOfPlayers] = useState<number>(2);
  const [selectedCharacters, setSelectedCharacters] = useState<Character[]>([]);
  const [selectedCharactersFilter, setSelectedCharactersFilter] = useState<Set<string>>(() => new Set(characters.map(char => char.id)));

  const handleSpinComplete = (chosenCharacters: Character[]) => {
    setSelectedCharacters(chosenCharacters);
  };

  const handleCharacterToggle = (characterId: string) => {
    setSelectedCharactersFilter(prev => {
      const newSet = new Set(prev);
      if (newSet.has(characterId)) {
        newSet.delete(characterId);
      } else {
        newSet.add(characterId);
      }
      return newSet;
    });
  };

  const handleRoleToggle = (role: string) => {
    const roleCharacters = characters.filter(char => char.role === role);
    const allSelected = roleCharacters.every(char => selectedCharactersFilter.has(char.id));
    
    if (allSelected) {
      // Deselect all characters in this role
      roleCharacters.forEach(char => {
        if (selectedCharactersFilter.has(char.id)) {
          handleCharacterToggle(char.id);
        }
      });
    } else {
      // Select all characters in this role
      roleCharacters.forEach(char => {
        if (!selectedCharactersFilter.has(char.id)) {
          handleCharacterToggle(char.id);
        }
      });
    }
  };

  const handleSelectAll = () => {
    setSelectedCharactersFilter(new Set(characters.map(char => char.id)));
  };

  const handleDeselectAll = () => {
    setSelectedCharactersFilter(new Set());
  };

  return (
    <div className="space-y-8">
      {/* Number of Players Selector */}
      <div className="flex flex-col items-center mb-8">
        <h2 className="font-display text-2xl font-bold uppercase italic tracking-wide mb-4 text-center">
          Number of Players
        </h2>
        <div className="flex gap-2 sm:gap-3 flex-wrap justify-center" role="group" aria-label="Number of players">
          {[2, 3, 4, 5, 6].map((num) => (
            <button
              key={num}
              type="button"
              aria-pressed={numberOfPlayers === num}
              onClick={() => {
                setNumberOfPlayers(num);
                setSelectedCharacters([]);
              }}
              className={`h-14 w-14 rounded-xl font-display text-2xl font-extrabold italic transition-all ${
                numberOfPlayers === num
                  ? "bg-gold text-ink-950 scale-110 shadow-[0_8px_24px_-6px_rgba(255,197,61,0.7)]"
                  : "bg-ink-800/80 text-white/80 hover:bg-ink-700 hover:text-white border border-white/10"
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Character Filter */}
      <div className="mb-6">
        <CustomCharacterFilter
          characters={characters}
          selectedCharacters={selectedCharactersFilter}
          onCharacterToggle={handleCharacterToggle}
          onRoleToggle={handleRoleToggle}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
        />
      </div>

      {/* Party Wheel Component */}
      <PartyWheel
        characters={characters}
        numberOfWheels={numberOfPlayers}
        onSpinComplete={handleSpinComplete}
        customFilter={selectedCharactersFilter.size > 0 ? selectedCharactersFilter : undefined}
      />
    </div>
  );
}
