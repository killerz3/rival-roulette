"use client";

import { useState } from "react";
import { UrinalCallout } from "@/components/UrinalCallout";
import { AnimatePresence, motion } from "framer-motion";
import { Target } from "lucide-react";
import { 
  Challenge, 
  challenges, 
  getRandomChallenge, 
  getChallengesByCategory, 
  getChallengesByDifficulty 
} from "@/app/data/challenges";

export function ChallengesApp() {
  const [randomChallenge, setRandomChallenge] = useState<Challenge | null>(null);
  const [roll, setRoll] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<Challenge['category'] | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Challenge['difficulty'] | 'all'>('all');
  const [displayedChallenges, setDisplayedChallenges] = useState<Challenge[]>(challenges);

  const categories: Array<{ value: Challenge['category'] | 'all', label: string }> = [
    { value: 'all', label: 'All Categories' },
    { value: 'damage', label: 'Damage' },
    { value: 'healing', label: 'Healing' },
    { value: 'elimination', label: 'Elimination' },
    { value: 'support', label: 'Support' },
    { value: 'ability', label: 'Ability Usage' },
    { value: 'general', label: 'General' }
  ];

  const difficulties: Array<{ value: Challenge['difficulty'] | 'all', label: string }> = [
    { value: 'all', label: 'All Difficulties' },
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
    { value: 'extreme', label: 'Extreme' },
    { value: 'impossible', label: 'Impossible' }
  ];

  const handleGetRandomChallenge = () => {
    const challenge = getRandomChallenge(selectedCategory, selectedDifficulty);
    setRandomChallenge(challenge);
    setRoll(r => r + 1);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const category = e.target.value as Challenge['category'] | 'all';
    setSelectedCategory(category);
    
    // Update displayed challenges
    if (selectedDifficulty === 'all') {
      setDisplayedChallenges(getChallengesByCategory(category));
    } else {
      const filteredByDifficulty = getChallengesByDifficulty(selectedDifficulty);
      setDisplayedChallenges(
        category === 'all' 
          ? filteredByDifficulty 
          : filteredByDifficulty.filter(c => c.category === category)
      );
    }
  };

  const handleDifficultyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const difficulty = e.target.value as Challenge['difficulty'] | 'all';
    setSelectedDifficulty(difficulty);
    
    // Update displayed challenges
    if (selectedCategory === 'all') {
      setDisplayedChallenges(getChallengesByDifficulty(difficulty));
    } else {
      const filteredByCategory = getChallengesByCategory(selectedCategory);
      setDisplayedChallenges(
        difficulty === 'all' 
          ? filteredByCategory 
          : filteredByCategory.filter(c => c.difficulty === difficulty)
      );
    }
  };

  // Helper function to get difficulty badge color
  const getDifficultyColor = (difficulty: Challenge['difficulty']): string => {
    switch (difficulty) {
      case 'easy': return 'border-strategist/40 bg-strategist/15 text-strategist';
      case 'medium': return 'border-gold/40 bg-gold/15 text-gold';
      case 'hard': return 'border-orange-400/40 bg-orange-400/15 text-orange-300';
      case 'extreme': return 'border-crimson/50 bg-crimson/20 text-crimson-400';
      case 'impossible': return 'border-crimson bg-ink-950 text-white';
      default: return 'border-white/10 bg-white/5 text-white/70';
    }
  };
  const badge = 'px-2.5 py-0.5 text-xs font-semibold rounded-full border';
  const categoryBadge = `${badge} border-vanguard/30 bg-vanguard/10 text-vanguard`;

  return (
        <div className="flex flex-col items-center justify-center space-y-6">
          <div className="w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
            <div>
              <label htmlFor="category" className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">
                Category
              </label>
              <select
                id="category"
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="w-full px-3 py-2.5 bg-ink-800 rounded-xl text-white border border-white/10 focus:border-gold/60 focus:outline-none"
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="difficulty" className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">
                Difficulty
              </label>
              <select
                id="difficulty"
                value={selectedDifficulty}
                onChange={handleDifficultyChange}
                className="w-full px-3 py-2.5 bg-ink-800 rounded-xl text-white border border-white/10 focus:border-gold/60 focus:outline-none"
              >
                {difficulties.map((difficulty) => (
                  <option key={difficulty.value} value={difficulty.value}>
                    {difficulty.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="button" onClick={handleGetRandomChallenge} className="btn-spin min-w-[260px] text-xl">
            <Target className="h-6 w-6" strokeWidth={2.75} aria-hidden="true" />
            Get Random Challenge
          </button>

          <AnimatePresence mode="wait">
            {randomChallenge && (
              <motion.div
                key={roll}
                initial={{ opacity: 0, y: 16, rotateX: -30 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="panel relative mt-4 w-full max-w-2xl overflow-hidden p-6 sm:p-8"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-crimson via-gold to-crimson" />
                <h2 className="eyebrow text-center mb-3">Your Challenge</h2>
                <p className="text-2xl font-semibold text-center leading-snug">{randomChallenge.text}</p>
                <div className="flex justify-center mt-5 gap-2">
                  <span className={categoryBadge}>
                    {categories.find(c => c.value === randomChallenge.category)?.label}
                  </span>
                  <span className={`${badge} ${getDifficultyColor(randomChallenge.difficulty)}`}>
                    {randomChallenge.difficulty.charAt(0).toUpperCase() + randomChallenge.difficulty.slice(1)}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <UrinalCallout />

          <div className="mt-12 w-full">
            <h2 className="font-display text-2xl font-bold uppercase italic tracking-wide mb-4">Available Challenges ({displayedChallenges.length})</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
              {displayedChallenges.map((challenge, index) => (
                <li key={index} className="p-4 rounded-xl border border-white/[0.06] bg-ink-800/50 flex flex-col">
                  <span className="text-white/90">{challenge.text}</span>
                  <div className="flex mt-2.5 gap-2">
                    <span className={categoryBadge}>
                      {categories.find(c => c.value === challenge.category)?.label}
                    </span>
                    <span className={`${badge} ${getDifficultyColor(challenge.difficulty)}`}>
                      {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
  );
}
