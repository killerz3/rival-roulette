import React, { useState, useEffect, useRef } from 'react';
import type { Character } from '@/lib/process-data';
import { Reel, spinSchedule, centredSet, randomSet, buzz } from '@/components/Reel';
import { Dices } from 'lucide-react';

type CharacterWheelProps = {
  characters: Character[];
  onSelect: (character: Character) => void;
  filterRole?: string;
  customFilter?: Set<string>;
};

function filterCharacters(characters: Character[], filterRole?: string, customFilter?: Set<string>) {
  if (customFilter && customFilter.size > 0) return characters.filter(char => customFilter.has(char.id));
  if (filterRole && filterRole !== 'ALL') return characters.filter(char => char.role === filterRole);
  return characters;
}

export function CharacterWheel({ characters, onSelect, filterRole, customFilter }: CharacterWheelProps) {
  const [spinning, setSpinning] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [visibleCharacters, setVisibleCharacters] = useState<Character[]>(() => filterCharacters(characters, filterRole, customFilter));
  // Deterministic first paint (matches the server HTML); shuffled once the page is live.
  const [displayedCharacters, setDisplayedCharacters] = useState<Character[]>(() => filterCharacters(characters, filterRole, customFilter).slice(0, 9));
  const [tick, setTick] = useState(0);
  const [tickMs, setTickMs] = useState(300);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(t => clearTimeout(t)), []);

  // Filter characters by role or custom filter
  useEffect(() => {
    setVisibleCharacters(filterCharacters(characters, filterRole, customFilter));
  }, [characters, filterRole, customFilter]);

  // Reset selected character if it's not in the visible characters after filtering
  useEffect(() => {
    if (selectedCharacter && !visibleCharacters.some(char => char.id === selectedCharacter.id)) {
      setSelectedCharacter(null);
    }
  }, [visibleCharacters, selectedCharacter]);

  // Display set: the selected character in the middle, or a random handful
  useEffect(() => {
    if (visibleCharacters.length === 0 || spinning) return;
    const selectedInVisible = selectedCharacter && visibleCharacters.find(char => char.id === selectedCharacter.id);
    setDisplayedCharacters(selectedInVisible ? centredSet(visibleCharacters, selectedInVisible) : randomSet(visibleCharacters));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleCharacters, selectedCharacter]);

  const spinWheel = () => {
    if (spinning || visibleCharacters.length === 0) return;

    setSpinning(true);
    setSelectedCharacter(null);
    const pool = visibleCharacters;

    // Stop spinning after random time (2-4 seconds), ticking fast and slowing down
    const spinDuration = 2000 + Math.random() * 2000;
    const delays = spinSchedule(spinDuration);
    let elapsed = 0;
    delays.forEach((d, i) => {
      timers.current.push(window.setTimeout(() => {
        setTickMs(d);
        setTick(t => t + 1);
        setDisplayedCharacters(randomSet(pool));
        if (i % 3 === 0 && d > 90) buzz(4);
      }, elapsed));
      elapsed += d;
    });

    timers.current.push(window.setTimeout(() => {
      // Select final character
      const randomIndex = Math.floor(Math.random() * pool.length);
      const selected = pool[randomIndex];

      // One last slow slide that lands the winner under the pointer
      setTickMs(420);
      setTick(t => t + 1);
      setDisplayedCharacters(centredSet(pool, selected));

      timers.current.push(window.setTimeout(() => {
        setSelectedCharacter(selected);
        onSelect(selected);
        setSpinning(false);
        buzz([18, 40, 30]);
      }, 430));
    }, elapsed));
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full mb-6">
        <Reel
          characters={displayedCharacters}
          selectedId={selectedCharacter?.id}
          spinning={spinning}
          tick={tick}
          tickMs={tickMs}
        />
      </div>

      <button
        type="button"
        onClick={spinWheel}
        disabled={spinning || visibleCharacters.length === 0}
        className="btn-spin min-w-[240px]"
      >
        <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/25 blur-md animate-shine" />
        <Dices className="h-6 w-6" strokeWidth={2.75} aria-hidden="true" />
        {spinning ? "Spinning..." : "Spin The Wheel!"}
      </button>
      <p className="mt-3 text-xs text-white/45" aria-live="polite">
        {visibleCharacters.length === 0
          ? 'Pick at least one hero to spin.'
          : `${visibleCharacters.length} hero${visibleCharacters.length === 1 ? '' : 'es'} in the pool`}
      </p>
    </div>
  );
}
