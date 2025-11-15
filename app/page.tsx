import { redirect } from 'next/navigation'
import { getUser } from '@/app/actions/auth'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function Home() {
  const user = await getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <main className="flex w-full max-w-4xl flex-col items-center justify-center gap-8 px-4 py-16 text-center">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight">
            Expense Tracker
          </h1>
          <p className="text-xl text-muted-foreground">
            Take control of your finances. Track, analyze, and manage your expenses with ease.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/signup">
              Get Started
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/signin">
              Sign In
            </Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Track Expenses</h3>
            <p className="text-sm text-muted-foreground">
              Easily log and categorize your daily expenses
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Analyze Spending</h3>
            <p className="text-sm text-muted-foreground">
              Get insights into your spending patterns
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Stay Organized</h3>
            <p className="text-sm text-muted-foreground">
              Keep all your financial records in one place
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
