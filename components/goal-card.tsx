'use client'

import { Trash2Icon, PlusIcon } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { goalStyle, formatMoney } from '@/lib/goal-style'
import { AnimatedNumber } from '@/components/animated-number'
import type { Goal } from '@/lib/types'
import { cn } from '@/lib/utils'

export function GoalCard({
  goal,
  onAddMoney,
  onDelete,
}: {
  goal: Goal
  onAddMoney: () => void
  onDelete: () => void
}) {
  const style = goalStyle(goal.color)
  const pct = Math.min(
    100,
    goal.target_amount > 0 ? (goal.saved_amount / goal.target_amount) * 100 : 0,
  )
  const isComplete = Boolean(goal.completed_at)

  return (
    <Card
      className={cn(
        'animate-pop transition-transform hover:-translate-y-0.5',
        isComplete && 'ring-2 ring-offset-1 ring-offset-background',
        isComplete && style.ring,
      )}
    >
      <CardHeader className="flex-row items-center justify-between gap-2 px-4 pt-4">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              'flex size-10 items-center justify-center rounded-2xl text-xl',
              style.soft,
              isComplete && 'animate-wiggle',
            )}
          >
            {goal.emoji}
          </span>
          <div>
            <p className="font-display font-semibold leading-tight">
              {goal.name}
            </p>
            {isComplete ? (
              <Badge className={cn('mt-0.5', style.soft, style.text)}>
                🎉 Goal reached!
              </Badge>
            ) : (
              <p className="text-xs text-muted-foreground">
                {pct.toFixed(0)}% there
              </p>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onDelete}
          aria-label={`Delete ${goal.name}`}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2Icon />
        </Button>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 px-4 pb-4">
        <div
          className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-700 ease-out',
              style.bar,
            )}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold tabular-nums">
            <AnimatedNumber
              value={goal.saved_amount}
              format={(n) => formatMoney(n)}
            />
          </span>
          <span className="text-muted-foreground">
            of {formatMoney(goal.target_amount)}
          </span>
        </div>

        {!isComplete && (
          <Button
            onClick={onAddMoney}
            size="sm"
            className="mt-1 gap-1"
            variant="secondary"
          >
            <PlusIcon /> Add money
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
