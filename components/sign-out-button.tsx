'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { LogOutIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { signOut } from '@/app/actions/goals'

export function SignOutButton() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Sign out"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await signOut()
          router.push('/auth/login')
          router.refresh()
        })
      }
    >
      <LogOutIcon />
    </Button>
  )
}
