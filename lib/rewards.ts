import type { Contribution, RewardSpend } from '@/lib/types'

export function totalSaved(contributions: Contribution[]): number {
  return contributions.reduce((sum, c) => sum + c.amount, 0)
}

export function rewardEarned(
  contributions: Contribution[],
  rewardPercent: number,
): number {
  return totalSaved(contributions) * (rewardPercent / 100)
}

export function rewardSpent(spends: RewardSpend[]): number {
  return spends.reduce((sum, s) => sum + s.amount, 0)
}

/** The couple's current "fun money" balance available to spend. */
export function rewardBalance(
  contributions: Contribution[],
  spends: RewardSpend[],
  rewardPercent: number,
): number {
  return rewardEarned(contributions, rewardPercent) - rewardSpent(spends)
}
