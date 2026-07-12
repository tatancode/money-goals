export type Goal = {
  id: string
  name: string
  emoji: string
  color: string
  target_amount: number
  saved_amount: number
  created_at: string
  completed_at: string | null
}

export type Contribution = {
  id: string
  goal_id: string
  amount: number
  note: string | null
  contributor: string | null
  /** Reward rate in effect when this contribution was made (locked in). */
  reward_percent: number
  created_at: string
}

export type RewardSpend = {
  id: string
  amount: number
  description: string
  spender: string | null
  created_at: string
}

export type DashboardData = {
  goals: Goal[]
  contributions: Contribution[]
  spends: RewardSpend[]
  rewardPercent: number
}

export const GOAL_COLORS = [
  'mint',
  'gold',
  'coral',
  'sky',
  'grape',
  'lime',
] as const

export type GoalColor = (typeof GOAL_COLORS)[number]

export const GOAL_EMOJIS = [
  '🎯',
  '🏖️',
  '🏠',
  '🚗',
  '✈️',
  '💍',
  '🎓',
  '🐶',
  '👶',
  '🎸',
  '💻',
  '🛋️',
  '🎁',
  '🌱',
  '🏔️',
]
