'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatsHeader } from '@/components/stats-header'
import { RewardPanel } from '@/components/reward-panel'
import { GoalCard } from '@/components/goal-card'
import { AddGoalDialog } from '@/components/add-goal-dialog'
import { ContributeDialog } from '@/components/contribute-dialog'
import { CelebrationOverlay } from '@/components/celebration-overlay'
import { deleteGoal } from '@/app/actions/goals'
import { rewardBalance } from '@/lib/rewards'
import { formatMoney } from '@/lib/goal-style'
import { bigCelebration } from '@/lib/celebrate'
import type { DashboardData, Goal } from '@/lib/types'

export function Dashboard({
  data,
  userEmail,
}: {
  data: DashboardData
  userEmail: string
}) {
  const router = useRouter()
  const [addGoalOpen, setAddGoalOpen] = useState(false)
  const [contributeGoal, setContributeGoal] = useState<Goal | null>(null)
  const [celebration, setCelebration] = useState<string | null>(null)

  const refresh = () => router.refresh()

  const { goals, contributions, spends, rewardPercent } = data
  const totalSaved = goals.reduce((sum, g) => sum + g.saved_amount, 0)
  const goalsCompleted = goals.filter((g) => g.completed_at).length
  const balance = rewardBalance(contributions, spends)

  const handleDelete = async (goal: Goal) => {
    if (!confirm(`Delete "${goal.name}"? This can't be undone.`)) return
    try {
      const result = await deleteGoal(goal.id)
      if (!result.ok) {
        alert(`Couldn't delete that goal: ${result.error}`)
        return
      }
      refresh()
    } catch (e) {
      alert(
        `Couldn't delete that goal: ${
          e instanceof Error ? e.message : 'Something went wrong'
        }`,
      )
    }
  }

  const handleContributed = (result: { justCompleted: boolean }) => {
    if (result.justCompleted && contributeGoal) {
      bigCelebration()
      setCelebration(
        `"${contributeGoal.name}" is fully funded. Go treat yourselves!`,
      )
    }
    refresh()
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-5 p-4 pb-20 sm:p-6">
      <StatsHeader
        totalSaved={totalSaved}
        goalsCompleted={goalsCompleted}
        goalsInProgress={goals.length - goalsCompleted}
        userEmail={userEmail}
      />

      <RewardPanel
        balance={balance}
        rewardPercent={rewardPercent}
        recentSpends={spends}
        onChanged={refresh}
      />

      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Your goals</h2>
        <Button onClick={() => setAddGoalOpen(true)} size="sm" className="gap-1.5">
          <PlusIcon /> New goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-3xl bg-card p-10 text-center ring-1 ring-foreground/10">
          <span className="text-4xl">🎯</span>
          <p className="font-display font-semibold">No goals yet</p>
          <p className="max-w-xs text-sm text-muted-foreground">
            Create your first savings goal together and start stacking up
            {' '}{formatMoney(0)} progress.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onAddMoney={() => setContributeGoal(goal)}
              onDelete={() => handleDelete(goal)}
            />
          ))}
        </div>
      )}

      <AddGoalDialog
        open={addGoalOpen}
        onOpenChange={setAddGoalOpen}
        onCreated={refresh}
      />

      <ContributeDialog
        goal={contributeGoal}
        open={contributeGoal !== null}
        onOpenChange={(v) => !v && setContributeGoal(null)}
        onContributed={handleContributed}
      />

      <CelebrationOverlay
        message={celebration}
        onDismiss={() => setCelebration(null)}
      />
    </main>
  )
}
