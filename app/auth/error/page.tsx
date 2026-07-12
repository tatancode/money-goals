import Link from 'next/link'

export default function AuthErrorPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm rounded-3xl bg-card p-8 text-center text-card-foreground ring-1 ring-foreground/10">
        <span className="text-5xl">😵</span>
        <h1 className="mt-3 font-display text-xl font-bold">
          Something went sideways
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn&apos;t confirm that sign-in link. It may have expired.
        </p>
        <Link
          href="/auth/login"
          className="mt-6 inline-block text-sm font-medium text-primary underline underline-offset-4"
        >
          Back to sign in
        </Link>
      </div>
    </main>
  )
}
