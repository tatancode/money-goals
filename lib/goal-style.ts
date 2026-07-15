export type GoalStyle = {
  bar: string
  soft: string
  text: string
  ring: string
  dot: string
}

const STYLES: Record<string, GoalStyle> = {
  mint: {
    bar: 'bg-emerald-500',
    soft: 'bg-emerald-100 dark:bg-emerald-500/15',
    text: 'text-emerald-700 dark:text-emerald-300',
    ring: 'ring-emerald-200 dark:ring-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  gold: {
    bar: 'bg-amber-400',
    soft: 'bg-amber-100 dark:bg-amber-400/15',
    text: 'text-amber-700 dark:text-amber-300',
    ring: 'ring-amber-200 dark:ring-amber-400/30',
    dot: 'bg-amber-400',
  },
  coral: {
    bar: 'bg-rose-400',
    soft: 'bg-rose-100 dark:bg-rose-400/15',
    text: 'text-rose-700 dark:text-rose-300',
    ring: 'ring-rose-200 dark:ring-rose-400/30',
    dot: 'bg-rose-400',
  },
  sky: {
    bar: 'bg-sky-400',
    soft: 'bg-sky-100 dark:bg-sky-400/15',
    text: 'text-sky-700 dark:text-sky-300',
    ring: 'ring-sky-200 dark:ring-sky-400/30',
    dot: 'bg-sky-400',
  },
  grape: {
    bar: 'bg-violet-400',
    soft: 'bg-violet-100 dark:bg-violet-400/15',
    text: 'text-violet-700 dark:text-violet-300',
    ring: 'ring-violet-200 dark:ring-violet-400/30',
    dot: 'bg-violet-400',
  },
  lime: {
    bar: 'bg-lime-500',
    soft: 'bg-lime-100 dark:bg-lime-500/15',
    text: 'text-lime-700 dark:text-lime-300',
    ring: 'ring-lime-200 dark:ring-lime-500/30',
    dot: 'bg-lime-500',
  },
}

export function goalStyle(color: string): GoalStyle {
  return STYLES[color] ?? STYLES.mint
}

export function formatMoney(n: number, compact = false): string {
  if (compact && Math.abs(n) >= 1000) {
    return `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`
  }
  return n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })
}
