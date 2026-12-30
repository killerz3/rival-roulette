import React, { useState, useEffect } from 'react';
import type { Character } from '@/lib/process-data';
import { motion, AnimatePresence } from 'framer-motion';
import { roleMeta, sortRoles } from '@/lib/roles';
import { SlidersHorizontal, Search } from 'lucide-react';

type CustomCharacterFilterProps = {
  characters: Character[];
  selectedCharacters: Set<string>;
  onCharacterToggle: (characterId: string) => void;
  onRoleToggle: (role: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
};

export function CustomCharacterFilter({
  characters,
  selectedCharacters,
  onCharacterToggle,
  onRoleToggle,
  onSelectAll,
  onDeselectAll
}: CustomCharacterFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Group characters by role
  const charactersByRole = characters.reduce((acc, character) => {
    if (!acc[character.role]) {
      acc[character.role] = [];
    }
    acc[character.role].push(character);
    return acc;
  }, {} as Record<string, Character[]>);

  // Filter characters based on search term
  const filteredCharacters = characters.filter(character =>
    character.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    character.real_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Check if all characters in a role are selected
  const isRoleFullySelected = (role: string) => {
    const roleCharacters = charactersByRole[role] || [];
    return roleCharacters.length > 0 && roleCharacters.every(char => selectedCharacters.has(char.id));
  };

  // Check if some characters in a role are selected
  const isRolePartiallySelected = (role: string) => {
    const roleCharacters = charactersByRole[role] || [];
    return roleCharacters.some(char => selectedCharacters.has(char.id));
  };

  const handleRoleToggle = (role: string) => {
    const roleCharacters = charactersByRole[role] || [];
    const allSelected = isRoleFullySelected(role);
    
    if (allSelected) {
      // Deselect all characters in this role
      roleCharacters.forEach(char => {
        if (selectedCharacters.has(char.id)) {
          onCharacterToggle(char.id);
        }
      });
    } else {
      // Select all characters in this role
      roleCharacters.forEach(char => {
        if (!selectedCharacters.has(char.id)) {
          onCharacterToggle(char.id);
        }
      });
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex flex-col items-center space-y-4">
        {/* Main Filter Toggle Button */}
        <button type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-expanded={isExpanded}
          className={`chip min-w-[220px] mb-5 h-auto ${isExpanded ? 'chip-active' : ''}`}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {isExpanded ? 'Hide Custom Filter' : 'Custom Character Filter'}
          <span className={`ml-1 rounded-full px-2 py-0.5 text-xs ${isExpanded ? 'bg-ink-950/15' : 'bg-white/10'}`}>
            {selectedCharacters.size}/{characters.length}
          </span>
        </button>

        {/* Quick Actions */}
        {isExpanded && (
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button"
              onClick={onSelectAll}
              className="chip h-auto py-1.5 text-xs"
            >
              Select All
            </button>
            <button type="button"
              onClick={onDeselectAll}
              className="chip h-auto py-1.5 text-xs"
            >
              Deselect All
            </button>
          </div>
        )}

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="panel w-full overflow-hidden p-4"
            >
              {/* Search Bar */}
              <div className="relative mb-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
                <input
                  aria-label="Search characters"
                  type="text"
                  placeholder="Search characters..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-ink-900 py-2.5 pl-9 pr-4 text-white placeholder-white/35 focus:border-gold/60 focus:outline-none"
                />
              </div>

              {/* Character Selection by Role */}
              <div className="space-y-4">
                {sortRoles(Object.keys(charactersByRole)).map((role) => {
                  const roleCharacters = charactersByRole[role];
                  const r = roleMeta(role);
                  const filteredRoleCharacters = roleCharacters.filter(char =>
                    char.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    char.real_name.toLowerCase().includes(searchTerm.toLowerCase())
                  );

                  if (filteredRoleCharacters.length === 0) return null;

                  return (
                    <div key={role} className="space-y-2">
                      {/* Role Header */}
                      <div className="flex items-center justify-between">
                        <button type="button"
                          onClick={() => handleRoleToggle(role)}
                          className="h-auto min-w-[120px] gap-2 rounded-full border px-4 py-1.5 font-display text-[15px] font-bold uppercase italic tracking-wide transition-colors"
                          style={
                            isRoleFullySelected(role)
                              ? { background: r.hex, borderColor: r.hex, color: '#05060c' }
                              : isRolePartiallySelected(role)
                              ? { background: `${r.hex}26`, borderColor: `${r.hex}88`, color: r.hex }
                              : { background: 'transparent', borderColor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }
                          }
                        >
                          {role} ({filteredRoleCharacters.length})
                        </button>
                      </div>

                      {/* Individual Characters */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                        {filteredRoleCharacters.map((character) => (
                          <button type="button"
                            key={character.id}
                            onClick={() => onCharacterToggle(character.id)}
                            aria-pressed={selectedCharacters.has(character.id)}
                            className={`h-auto rounded-xl border px-2 py-1.5 text-left justify-start text-xs font-semibold transition-all ${
                              selectedCharacters.has(character.id)
                                ? 'border-white/20 bg-ink-600 text-white'
                                : 'border-white/5 bg-ink-900/60 text-white/40 hover:text-white/70'
                            }`}
                          >
                            <div className="flex min-w-0 items-center space-x-2">
                              <img
                                src={character.thumb}
                                alt=""
                                loading="lazy"
                                className={`h-8 w-8 flex-shrink-0 rounded-lg object-cover ring-2 ${selectedCharacters.has(character.id) ? '' : 'opacity-40 grayscale'}`}
                                style={{ ['--tw-ring-color' as string]: selectedCharacters.has(character.id) ? r.hex : 'transparent' }}
                              />
                              <span className="truncate">{character.name}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selection Summary */}
              <div className="mt-4 pt-4 border-t border-white/10 text-center text-sm text-white/50">
                {selectedCharacters.size} of {characters.length} characters selected
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
