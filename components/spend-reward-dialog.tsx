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
import { spendReward } from '@/app/actions/goals'
import { formatMoney } from '@/lib/goal-style'

export function SpendRewardDialog({
  open,
  onOpenChange,
  balance,
  onSpent,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  balance: number
  onSpent: () => void
}) {
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [spender, setSpender] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setAmount('')
    setDescription('')
    setSpender('')
    setError(null)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = Number.parseFloat(amount)
    if (!value || value <= 0) return setError('Enter an amount above $0')
    // Compare in cents to avoid floating-point rounding blocking an
    // exact-balance spend (e.g. 0.1 + 0.2 !== 0.3).
    if (Math.round(value * 100) > Math.round(balance * 100))
      return setError(`You only have ${formatMoney(balance)} of fun money`)
    if (!description.trim()) return setError('What are you treating yourself to?')

    setSaving(true)
    setError(null)
    try {
      const result = await spendReward({
        amount: value,
        description: description.trim(),
        spender: spender.trim() || undefined,
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      reset()
      onOpenChange(false)
      onSpent()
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
            🎁 Treat yourselves
          </DialogTitle>
          <DialogDescription>
            You&apos;ve got {formatMoney(balance)} in fun money earned from
            saving. Log what you spent it on.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-5 py-2">
          <div className="grid gap-2">
            <Label htmlFor="spend-amount">Amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="spend-amount"
                type="number"
                inputMode="decimal"
                min={0.01}
                step="0.01"
                autoFocus
                className="pl-7"
                placeholder="20"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="spend-description">What for?</Label>
            <Input
              id="spend-description"
              placeholder="Date night dessert"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={80}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="spender">Who&apos;s treating themselves?</Label>
            <Input
              id="spender"
              placeholder="Me, my wife, both of us…"
              value={spender}
              onChange={(e) => setSpender(e.target.value)}
              maxLength={30}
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
            <Button type="submit" disabled={saving || balance <= 0}>
              {saving ? 'Logging…' : 'Log it'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
