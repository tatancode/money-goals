'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { addContribution } from '@/app/actions/goals'
import { formatMoney } from '@/lib/goal-style'
import { coinBurst } from '@/lib/celebrate'
import { cn } from '@/lib/utils'
import type { Goal } from '@/lib/types'

const CONTRIBUTOR_KEY = 'nest-egg:last-contributor'

export function ContributeDialog({
  goal,
  open,
  onOpenChange,
  onContributed,
}: {
  goal: Goal | null
  open: boolean
  onOpenChange: (v: boolean) => void
  onContributed: (result: { justCompleted: boolean }) => void
}) {
  const [amount, setAmount] = useState('')
  const [contributor, setContributor] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setAmount('')
    setNote('')
    setError(null)
  }

  useEffect(() => {
    if (open) {
      setContributor(localStorage.getItem(CONTRIBUTOR_KEY) ?? '')
    }
  }, [open])

  if (!goal) return null

  const remaining = Math.max(0, goal.target_amount - goal.saved_amount)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = Number.parseFloat(amount)
    if (!value || value <= 0) return setError('Enter an amount above $0')

    setSaving(true)
    setError(null)
    try {
      const result = await addContribution({
        goal_id: goal.id,
        amount: value,
        note: note.trim() || undefined,
        contributor: contributor.trim() || undefined,
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      if (contributor.trim()) {
        localStorage.setItem(CONTRIBUTOR_KEY, contributor.trim())
      }
      coinBurst(0.5, 0.6)
      reset()
      onOpenChange(false)
      onContributed({ justCompleted: result.justCompleted })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) reset()
        onOpenChange(v)
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {goal.emoji} Add to {goal.name}
          </DialogTitle>
          <DialogDescription>
            {remaining > 0
              ? `${formatMoney(remaining)} to go — every bit counts!`
              : "You've hit the target — this tops it off."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-5 py-2">
          <div className="grid gap-2">
            <Label htmlFor="contribution-amount">Amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="contribution-amount"
                type="number"
                inputMode="decimal"
                min={0.01}
                step="0.01"
                autoFocus
                className="pl-7"
                placeholder="50"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5">
              {[10, 25, 50, 100].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => setAmount(String(quick))}
                  className={cn(
                    'rounded-full bg-muted px-2.5 py-1 text-xs font-medium transition-colors hover:bg-primary/15 hover:text-primary',
                  )}
                >
                  +${quick}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="contributor">Who&apos;s adding this?</Label>
            <Input
              id="contributor"
              placeholder="Me, my wife, both of us…"
              value={contributor}
              onChange={(e) => setContributor(e.target.value)}
              maxLength={30}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="note">Note (optional)</Label>
            <Input
              id="note"
              placeholder="Bonus from work"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={80}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Adding…' : 'Add it'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
