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
    soft: 'bg-emerald-100',
    text: 'text-emerald-700',
    ring: 'ring-emerald-200',
    dot: 'bg-emerald-500',
  },
  gold: {
    bar: 'bg-amber-400',
    soft: 'bg-amber-100',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
    dot: 'bg-amber-400',
  },
  coral: {
    bar: 'bg-rose-400',
    soft: 'bg-rose-100',
    text: 'text-rose-700',
    ring: 'ring-rose-200',
    dot: 'bg-rose-400',
  },
  sky: {
    bar: 'bg-sky-400',
    soft: 'bg-sky-100',
    text: 'text-sky-700',
    ring: 'ring-sky-200',
    dot: 'bg-sky-400',
  },
  grape: {
    bar: 'bg-violet-400',
    soft: 'bg-violet-100',
    text: 'text-violet-700',
    ring: 'ring-violet-200',
    dot: 'bg-violet-400',
  },
  lime: {
    bar: 'bg-lime-500',
    soft: 'bg-lime-100',
    text: 'text-lime-700',
    ring: 'ring-lime-200',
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
