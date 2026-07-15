'use client'

import { getLevelProgress } from '@/lib/levels'
import { formatMoney } from '@/lib/goal-style'
import { AnimatedNumber } from '@/components/animated-number'
import { SignOutButton } from '@/components/sign-out-button'
import { ThemeToggle } from '@/components/theme-toggle'

export function StatsHeader({
  totalSaved,
  goalsCompleted,
  goalsInProgress,
  userEmail,
}: {
  totalSaved: number
  goalsCompleted: number
  goalsInProgress: number
  userEmail: string
}) {
  const { current, next, progress } = getLevelProgress(totalSaved)

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-card p-5 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="animate-float text-4xl">{current.icon}</span>
        <div>
          <p className="font-display text-lg font-bold leading-tight">
            {current.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {userEmail ? `Signed in as ${userEmail}` : 'Nest Egg'}
          </p>
          {next && (
            <div className="mt-1.5 flex items-center gap-2">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <span className="text-[11px] text-muted-foreground">
                {next.icon} {next.name} next
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total saved</p>
          <p className="font-display text-xl font-bold tabular-nums">
            <AnimatedNumber
              value={totalSaved}
              format={(n) => formatMoney(n)}
            />
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Goals hit</p>
          <p className="font-display text-xl font-bold tabular-nums">
            {goalsCompleted}
            <span className="text-sm font-normal text-muted-foreground">
              /{goalsCompleted + goalsInProgress}
            </span>
          </p>
        </div>
        <ThemeToggle />
        <SignOutButton />
      </div>
    </div>
  )
}
