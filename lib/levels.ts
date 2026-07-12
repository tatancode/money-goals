export type Level = {
  name: string
  icon: string
  min: number
}

export const LEVELS: Level[] = [
  { name: 'Piggy Bank Rookie', icon: '🐷', min: 0 },
  { name: 'Coin Collector', icon: '🪙', min: 250 },
  { name: 'Savings Sprout', icon: '🌱', min: 1000 },
  { name: 'Budget Builder', icon: '🧱', min: 2500 },
  { name: 'Money Maven', icon: '💰', min: 7500 },
  { name: 'Wealth Wizard', icon: '🧙', min: 20000 },
  { name: 'Nest Egg Legend', icon: '🏆', min: 50000 },
]

export type LevelProgress = {
  current: Level
  next: Level | null
  /** 0-1 progress from current level's floor to next level's floor */
  progress: number
}

export function getLevelProgress(totalSaved: number): LevelProgress {
  let currentIndex = 0
  for (let i = 0; i < LEVELS.length; i++) {
    if (totalSaved >= LEVELS[i].min) currentIndex = i
    else break
  }

  const current = LEVELS[currentIndex]
  const next = LEVELS[currentIndex + 1] ?? null

  if (!next) return { current, next: null, progress: 1 }

  const span = next.min - current.min
  const progress = span > 0 ? (totalSaved - current.min) / span : 1

  return { current, next, progress: Math.min(1, Math.max(0, progress)) }
}
