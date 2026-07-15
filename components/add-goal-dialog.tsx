'use client'

import { useState } from 'react'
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
import { createGoal } from '@/app/actions/goals'
import { GOAL_COLORS, GOAL_EMOJIS } from '@/lib/types'
import { goalStyle } from '@/lib/goal-style'
import { cn } from '@/lib/utils'

export function AddGoalDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreated: () => void
}) {
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [emoji, setEmoji] = useState(GOAL_EMOJIS[0])
  const [color, setColor] = useState<string>(GOAL_COLORS[0])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setName('')
    setTarget('')
    setEmoji(GOAL_EMOJIS[0])
    setColor(GOAL_COLORS[0])
    setError(null)
  }

  const submit = async () => {
    const amount = Number.parseFloat(target)
    if (!name.trim()) return setError('Give your goal a name')
    if (!amount || amount <= 0) return setError('Enter a target above $0')
    setSaving(true)
    setError(null)
    try {
      const result = await createGoal({
        name: name.trim(),
        emoji,
        color,
        target_amount: amount,
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      reset()
      onOpenChange(false)
      onCreated()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            New savings goal
          </DialogTitle>
          <DialogDescription>
            Pick a vibe and set your target. Then start stacking!
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 py-2">
          <div className="grid gap-2">
            <Label htmlFor="goal-name">Goal name</Label>
            <Input
              id="goal-name"
              placeholder="Trip to Japan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="goal-target">Target amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="goal-target"
                type="number"
                inputMode="decimal"
                min={1}
                step="1"
                className="pl-7"
                placeholder="5,000"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Icon</Label>
            <div className="grid grid-cols-8 gap-1.5">
              {GOAL_EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={cn(
                    'flex aspect-square items-center justify-center rounded-xl text-xl transition-transform hover:scale-110',
                    emoji === e
                      ? 'bg-primary/15 ring-2 ring-primary'
                      : 'bg-muted',
                  )}
                  aria-label={`Choose ${e} icon`}
                  aria-pressed={emoji === e}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Color</Label>
            <div className="flex gap-2">
              {GOAL_COLORS.map((c) => {
                const s = goalStyle(c)
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={cn(
                      'h-9 w-9 rounded-full transition-transform hover:scale-110',
                      s.dot,
                      color === c &&
                        'ring-2 ring-offset-2 ring-offset-background ring-foreground/40',
                    )}
                    aria-label={`Choose ${c} color`}
                    aria-pressed={color === c}
                  />
                )
              })}
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? 'Creating…' : 'Create goal'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
