'use client'

import { useState, useTransition } from 'react'
import { SparklesIcon, GiftIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { AnimatedNumber } from '@/components/animated-number'
import { SpendRewardDialog } from '@/components/spend-reward-dialog'
import { updateRewardPercent } from '@/app/actions/goals'
import { formatMoney } from '@/lib/goal-style'
import type { RewardSpend } from '@/lib/types'

export function RewardPanel({
  balance,
  rewardPercent,
  recentSpends,
  onChanged,
}: {
  balance: number
  rewardPercent: number
  recentSpends: RewardSpend[]
  onChanged: () => void
}) {
  const [spendOpen, setSpendOpen] = useState(false)
  const [percent, setPercent] = useState(rewardPercent)
  const [rateError, setRateError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-emerald-50 dark:from-amber-950/20 dark:to-emerald-950/20">
      <CardContent className="flex flex-col gap-4 px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <SparklesIcon className="size-4 text-gold" />
              Fun money earned
            </p>
            <p className="mt-1 font-display text-4xl font-bold text-foreground">
              <AnimatedNumber value={balance} format={(n) => formatMoney(n)} />
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              You earn {percent}¢ of fun money for every dollar you save.
            </p>
          </div>
          <Button
            onClick={() => setSpendOpen(true)}
            disabled={balance <= 0}
            className="shrink-0 gap-1.5"
          >
            <GiftIcon /> Spend it
          </Button>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-background/60 px-3 py-2.5 ring-1 ring-foreground/5">
          <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
            Reward rate
          </span>
          <Slider
            value={[percent]}
            min={0}
            max={30}
            step={1}
            onValueChange={(v) => {
              const value = Array.isArray(v) ? v[0] : v
              setPercent(value)
              setRateError(null)
            }}
            onValueCommitted={(v) => {
              const value = Array.isArray(v) ? v[0] : v
              startTransition(async () => {
                try {
                  const result = await updateRewardPercent(value)
                  if (!result.ok) {
                    setPercent(rewardPercent)
                    setRateError(result.error)
                    return
                  }
                  onChanged()
                } catch (err) {
                  setPercent(rewardPercent)
                  setRateError(
                    err instanceof Error
                      ? err.message
                      : 'Could not save the reward rate',
                  )
                }
              })
            }}
            className="flex-1"
          />
          <span className="w-10 text-right text-xs font-semibold tabular-nums">
            {percent}%
          </span>
        </div>
        {rateError && <p className="text-xs text-destructive">{rateError}</p>}

        {recentSpends.length > 0 && (
          <ul className="flex flex-col gap-1.5 text-xs text-muted-foreground">
            {recentSpends.slice(0, 3).map((s) => (
              <li key={s.id} className="flex items-center justify-between">
                <span className="truncate">
                  {s.spender ? `${s.spender} · ` : ''}
                  {s.description}
                </span>
                <span className="shrink-0 font-medium text-foreground">
                  -{formatMoney(s.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <SpendRewardDialog
        open={spendOpen}
        onOpenChange={setSpendOpen}
        balance={balance}
        onSpent={onChanged}
      />
      {isPending && (
        <span className="sr-only" role="status">
          Saving reward rate…
        </span>
      )}
    </Card>
  )
}
