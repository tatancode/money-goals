import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDashboardData } from '@/app/actions/goals'
import { Dashboard } from '@/components/dashboard'

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const data = await getDashboardData()

  return <Dashboard data={data} userEmail={user.email ?? ''} />
}
