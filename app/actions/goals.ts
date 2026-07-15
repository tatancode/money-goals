'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { DashboardData } from '@/lib/types'

/**
 * Server actions return a result object instead of throwing. A thrown error
 * inside a Server Action is redacted by Next.js in production (the client
 * only sees the generic "An error occurred in the Server Components render"
 * message), which makes real failures — a missing column, an RLS denial —
 * impossible to diagnose. Returning the message keeps it visible, and the
 * console.error in `fail` puts the full error in the server (Vercel) logs.
 */
export type ActionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string }

function fail(context: string, error: unknown): { ok: false; error: string } {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : String(error)
  // Logs the full error (Postgres details/hint/code included) server-side.
  console.error(`[${context}]`, error)
  return { ok: false, error: message }
}

async function requireUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('You need to be signed in.')
  return { supabase, user }
}

export async function getDashboardData(): Promise<DashboardData> {
  const { supabase } = await requireUser()

  const [goalsRes, contributionsRes, spendsRes, settingsRes] =
    await Promise.all([
      supabase.from('goals').select('*').order('created_at', { ascending: true }),
      supabase
        .from('contributions')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('reward_spends')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('reward_settings')
        .select('reward_percent')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ])

  const toNum = <T extends Record<string, unknown>>(
    row: T,
    keys: string[],
  ): T => {
    const copy = { ...row } as Record<string, unknown>
    for (const k of keys) copy[k] = Number(copy[k])
    return copy as T
  }

  return {
    goals: (goalsRes.data ?? []).map((g) =>
      toNum(g, ['target_amount', 'saved_amount']),
    ),
    contributions: (contributionsRes.data ?? []).map((c) =>
      toNum(c, ['amount', 'reward_percent']),
    ),
    spends: (spendsRes.data ?? []).map((s) => toNum(s, ['amount'])),
    rewardPercent: settingsRes.data
      ? Number(settingsRes.data.reward_percent)
      : 10,
  }
}

export async function createGoal(input: {
  name: string
  emoji: string
  color: string
  target_amount: number
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser()
    const { error } = await supabase.from('goals').insert({
      user_id: user.id,
      name: input.name,
      emoji: input.emoji,
      color: input.color,
      target_amount: input.target_amount,
    })
    if (error) return fail('createGoal', error)
    revalidatePath('/')
    return { ok: true }
  } catch (e) {
    return fail('createGoal', e)
  }
}

export async function deleteGoal(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireUser()
    const { error } = await supabase.from('goals').delete().eq('id', id)
    if (error) return fail('deleteGoal', error)
    revalidatePath('/')
    return { ok: true }
  } catch (e) {
    return fail('deleteGoal', e)
  }
}

export async function addContribution(input: {
  goal_id: string
  amount: number
  note?: string
  contributor?: string
}): Promise<ActionResult<{ justCompleted: boolean; newSaved: number }>> {
  try {
    const { supabase, user } = await requireUser()

    // saved_amount/completed_at are updated atomically by a DB trigger on
    // insert, so concurrent contributions from both partners can't race each
    // other. We just need the goal's completed_at before and after to know if
    // *this* contribution was the one that finished it.
    const { data: before, error: beforeErr } = await supabase
      .from('goals')
      .select('completed_at')
      .eq('id', input.goal_id)
      .single()
    if (beforeErr || !before)
      return fail('addContribution', beforeErr ?? 'Goal not found')

    const { data: settings } = await supabase
      .from('reward_settings')
      .select('reward_percent')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    const { error: insertErr } = await supabase.from('contributions').insert({
      user_id: user.id,
      goal_id: input.goal_id,
      amount: input.amount,
      note: input.note ?? null,
      contributor: input.contributor ?? null,
      reward_percent: settings ? Number(settings.reward_percent) : 10,
    })
    if (insertErr) return fail('addContribution', insertErr)

    const { data: after, error: afterErr } = await supabase
      .from('goals')
      .select('saved_amount, completed_at')
      .eq('id', input.goal_id)
      .single()
    if (afterErr || !after)
      return fail('addContribution', afterErr ?? 'Goal not found')

    const justCompleted = !before.completed_at && Boolean(after.completed_at)

    revalidatePath('/')
    return { ok: true, justCompleted, newSaved: Number(after.saved_amount) }
  } catch (e) {
    return fail('addContribution', e)
  }
}

export async function spendReward(input: {
  amount: number
  description: string
  spender?: string
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser()
    const { error } = await supabase.from('reward_spends').insert({
      user_id: user.id,
      amount: input.amount,
      description: input.description,
      spender: input.spender ?? null,
    })
    if (error) return fail('spendReward', error)
    revalidatePath('/')
    return { ok: true }
  } catch (e) {
    return fail('spendReward', e)
  }
}

export async function updateRewardPercent(
  percent: number,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser()

    // reward_settings is keyed by user_id, but the household treats it as one
    // shared rate: whichever partner last adjusts it applies to both, since
    // getDashboardData reads back whichever row was updated most recently.
    const { error } = await supabase.from('reward_settings').upsert(
      {
        user_id: user.id,
        reward_percent: percent,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )
    if (error) return fail('updateRewardPercent', error)
    revalidatePath('/')
    return { ok: true }
  } catch (e) {
    return fail('updateRewardPercent', e)
  }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/')
}
