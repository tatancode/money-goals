import type { Contribution, RewardSpend } from '@/lib/types'

export function totalSaved(contributions: Contribution[]): number {
  return contributions.reduce((sum, c) => sum + c.amount, 0)
}

/**
 * Each contribution earned reward at whatever rate was active when it was
 * made, so changing the household's rate later doesn't retroactively change
 * what past contributions are worth.
 */
export function rewardEarned(contributions: Contribution[]): number {
  return contributions.reduce(
    (sum, c) => sum + c.amount * (c.reward_percent / 100),
    0,
  )
}

export function rewardSpent(spends: RewardSpend[]): number {
  return spends.reduce((sum, s) => sum + s.amount, 0)
}

/** The couple's current "fun money" balance available to spend. */
export function rewardBalance(
  contributions: Contribution[],
  spends: RewardSpend[],
): number {
  return rewardEarned(contributions) - rewardSpent(spends)
}
