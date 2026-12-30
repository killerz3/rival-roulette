import React, { useState, useEffect, useRef } from 'react';
import type { Character } from '@/lib/process-data';
import { Reel, spinSchedule, buzz } from '@/components/Reel';
import { roleMeta } from '@/lib/roles';
import { Dices } from 'lucide-react';

type PartyWheelProps = {
  characters: Character[];
  numberOfWheels: number;
  onSpinComplete: (chosenCharacters: Character[]) => void;
  roleFilters?: string[]; // Array of role filters, one per wheel
  customFilter?: Set<string>; // Custom character filter
};

const ROLES = ['ANY', 'VANGUARD', 'DUELIST', 'STRATEGIST'];

export function PartyWheel({ 
  characters, 
  numberOfWheels, 
  onSpinComplete,
  roleFilters = [],
  customFilter
}: PartyWheelProps) {
  const [spinning, setSpinning] = useState(false);
  const [selectedCharacters, setSelectedCharacters] = useState<Character[]>([]);
  const [displayedCharacters, setDisplayedCharacters] = useState<Character[][]>([]);
  const [currentRoleFilters, setCurrentRoleFilters] = useState<string[]>(
    Array(numberOfWheels).fill('ANY')
  );
  const [tick, setTick] = useState(0);
  const [tickMs, setTickMs] = useState(300);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(t => clearTimeout(t)), []);

  // Update role filters when numberOfWheels changes
  useEffect(() => {
    setCurrentRoleFilters(prev => {
      const newFilters = [...prev];
      while (newFilters.length < numberOfWheels) {
        newFilters.push('ANY');
      }
      while (newFilters.length > numberOfWheels) {
        newFilters.pop();
      }
      return newFilters;
    });
  }, [numberOfWheels]);

  // Get filtered characters for a specific wheel based on role filter and custom filter
  const getFilteredCharacters = (wheelIndex: number): Character[] => {
    let filtered = [...characters];
    
    // Apply custom filter if provided
    if (customFilter && customFilter.size > 0) {
      filtered = filtered.filter(char => customFilter.has(char.id));
    }
    
    // Apply role filter
    const roleFilter = currentRoleFilters[wheelIndex] || 'ANY';
    if (roleFilter !== 'ANY') {
      filtered = filtered.filter(char => char.role === roleFilter);
    }
    
    return filtered;
  };

  // Initialize displayed characters for each wheel
  useEffect(() => {
    const initialDisplays: Character[][] = [];
    for (let i = 0; i < numberOfWheels; i++) {
      const filtered = getFilteredCharacters(i);
      const shuffled = [...filtered].sort(() => 0.5 - Math.random());
      initialDisplays.push(shuffled.slice(0, Math.min(9, shuffled.length)));
    }
    setDisplayedCharacters(initialDisplays);
    setSelectedCharacters([]);
  }, [numberOfWheels, characters, customFilter, currentRoleFilters]);

  const handleRoleFilterChange = (wheelIndex: number, role: string) => {
    setCurrentRoleFilters(prev => {
      const newFilters = [...prev];
      newFilters[wheelIndex] = role;
      return newFilters;
    });
    setSelectedCharacters([]);
  };

  const spinWheels = () => {
    if (spinning) return;
    
    setSpinning(true);
    setSelectedCharacters([]);
    
    // Generate random characters during spin for all wheels, fast at first and slowing down
    const spinDuration = 2000 + Math.random() * 2000;
    let elapsed = 0;
    spinSchedule(spinDuration).forEach((d, step) => {
      timers.current.push(window.setTimeout(() => {
        setTickMs(d);
        setTick(t => t + 1);
        setDisplayedCharacters(prev => {
          const newDisplays = [...prev];
          for (let i = 0; i < numberOfWheels; i++) {
            const filtered = getFilteredCharacters(i);
            const shuffled = [...filtered].sort(() => 0.5 - Math.random());
            newDisplays[i] = shuffled.slice(0, Math.min(9, shuffled.length));
          }
          return newDisplays;
        });
        if (step % 3 === 0 && d > 90) buzz(4);
      }, elapsed));
      elapsed += d;
    });

    // Stop spinning after random time (2-4 seconds)
    timers.current.push(window.setTimeout(() => {
      
      // Select unique characters for each wheel
      const chosen: Character[] = [];
      const usedCharacterIds = new Set<string>();
      
      // First, select all unique characters
      for (let i = 0; i < numberOfWheels; i++) {
        const filtered = getFilteredCharacters(i);
        const available = filtered.filter(char => !usedCharacterIds.has(char.id));
        
        if (available.length === 0) {
          // Fallback: if no available characters, use any from the filtered set
          const fallback = filtered.filter(char => !chosen.some(c => c.id === char.id));
          if (fallback.length > 0) {
            const randomIndex = Math.floor(Math.random() * fallback.length);
            const selected = fallback[randomIndex];
            chosen.push(selected);
            usedCharacterIds.add(selected.id);
          }
          break;
        }
        
        const randomIndex = Math.floor(Math.random() * available.length);
        const selected = available[randomIndex];
        chosen.push(selected);
        usedCharacterIds.add(selected.id);
      }
      
      // Then update displays for all wheels at once
      setDisplayedCharacters(prev => {
        const newDisplays = [...prev];
        
        for (let i = 0; i < numberOfWheels; i++) {
          if (i >= chosen.length) break;
          
          const selected = chosen[i];
          const middleIndex = 4;
          
          // Use all characters except the chosen ones for display
          const filtered = getFilteredCharacters(i);
          const displayPool = filtered.filter(
            char => !chosen.some(chosenChar => chosenChar.id === char.id)
          );
          
          // Shuffle the display pool
          const shuffled = [...displayPool].sort(() => 0.5 - Math.random());
          const totalToDisplay = Math.min(9, shuffled.length + 1); // +1 for the selected character
          
          const displaySet: Character[] = [];
          
          // Fill positions before middle
          for (let j = 0; j < middleIndex && j < shuffled.length; j++) {
            displaySet.push(shuffled[j]);
          }
          
          // Add selected character in the middle
          displaySet.push(selected);
          
          // Fill positions after middle
          for (let j = middleIndex; j < totalToDisplay - 1 && (j - middleIndex) < shuffled.length; j++) {
            displaySet.push(shuffled[j - middleIndex]);
          }
          
          newDisplays[i] = displaySet;
        }
        
        return newDisplays;
      });
      
      setTickMs(420);
      setTick(t => t + 1);

      timers.current.push(window.setTimeout(() => {
        setSelectedCharacters(chosen);
        onSpinComplete(chosen);
        setSpinning(false);
        buzz([18, 40, 30]);
      }, 430));
    }, elapsed));
  };

  const getCharacterLabel = (index: number): string => {
    const labels = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
    return labels[index] || `${index + 1}th`;
  };

  const formatRoleName = (role: string): string => {
    if (role === 'ANY') return 'Any';
    return role.charAt(0) + role.slice(1).toLowerCase();
  };

  // Check if we have enough characters for all wheels
  const hasEnoughCharacters = () => {
    for (let i = 0; i < numberOfWheels; i++) {
      const filtered = getFilteredCharacters(i);
      if (filtered.length === 0) return false;
    }
    return true;
  };

  return (
    <div className="flex flex-col items-center w-full space-y-6">
      {/* Spin Button */}
      <button
        type="button"
        onClick={spinWheels}
        disabled={spinning || !hasEnoughCharacters()}
        className="btn-spin min-w-[240px]"
      >
        <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/25 blur-md animate-shine" />
        <Dices className="h-6 w-6" strokeWidth={2.75} aria-hidden="true" />
        {spinning ? "Spinning..." : "Spin The Wheel!"}
      </button>

      {!hasEnoughCharacters() && (
        <p className="text-sm text-gold text-center">
          Not enough characters available for all players. Please adjust role filters or character selection.
        </p>
      )}

      {/* Wheels and Chosen Characters in Rows */}
      <div className="w-full space-y-5">
        {Array.from({ length: numberOfWheels }).map((_, wheelIndex) => {
          const selectedChar = selectedCharacters[wheelIndex];
          const sr = selectedChar ? roleMeta(selectedChar.role) : null;

          return (
            <div key={wheelIndex} className="panel w-full p-3 sm:p-4">
              {/* Role Filter for this wheel */}
              <div className="mb-3 flex items-center gap-2 flex-wrap">
                <span className="mr-1 font-display text-base font-bold uppercase italic tracking-wide text-white/80">
                  {getCharacterLabel(wheelIndex)} Player
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {ROLES.map((role) => {
                    const active = (currentRoleFilters[wheelIndex] || 'ANY') === role;
                    const hex = role === 'ANY' ? '#ffc53d' : roleMeta(role).hex;
                    return (
                      <button
                        key={role}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleRoleFilterChange(wheelIndex, role)}
                        disabled={spinning}
                        className={`px-3 py-1 rounded-full border text-xs font-semibold transition-all ${
                          active ? 'text-ink-950' : 'border-white/10 bg-ink-900/60 text-white/70 hover:text-white hover:border-white/25'
                        } ${spinning ? 'opacity-50 cursor-not-allowed' : ''}`}
                        style={active ? { background: hex, borderColor: hex } : undefined}
                      >
                        {formatRoleName(role)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row: Spinner (desktop) / Placeholder (mobile) + Chosen Character */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left: Spinner (desktop) */}
                <div className="relative hidden md:block">
                  <Reel
                    characters={displayedCharacters[wheelIndex] || []}
                    selectedId={selectedChar?.id}
                    spinning={spinning}
                    tick={tick}
                    tickMs={tickMs}
                    size="md"
                  />
                </div>

                {/* Right: Chosen Character Display */}
                <div
                  className="w-full rounded-xl border border-white/10 bg-ink-900/70 overflow-hidden min-h-[112px] flex items-center transition-shadow"
                  style={sr ? { boxShadow: `inset 4px 0 0 ${sr.hex}, 0 0 30px -12px ${sr.hex}` } : undefined}
                >
                  {selectedChar ? (
                    <div className="p-4 w-full">
                      <div className="flex items-center gap-4">
                        <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 border-gold shadow-[0_0_20px_-4px_rgba(255,197,61,0.7)]">
                          <img
                            src={selectedChar.thumb}
                            alt={selectedChar.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-0.5">
                            {getCharacterLabel(wheelIndex)} Character
                          </h3>
                          <p className="headline text-3xl text-white truncate">
                            {selectedChar.name}
                          </p>
                          <p className={`text-sm font-semibold ${sr?.text}`}>
                            {sr?.label}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 w-full flex items-center justify-center">
                      {spinning ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/10 border-t-gold"></div>
                          <p className="text-sm text-white/50">Selecting...</p>
                        </div>
                      ) : (
                        <p className="text-sm text-white/50 text-center">
                          {getCharacterLabel(wheelIndex)} character will appear here
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
