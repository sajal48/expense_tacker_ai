import Link from 'next/link'

export default function AuthCodeErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8 text-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-destructive">
            Authentication Error
          </h1>
          <p className="mt-4 text-muted-foreground">
            Sorry, we couldn't complete your authentication request. This might be due to an expired or invalid link.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          <Link
            href="/signin"
            className="block w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
          >
            Go to Sign In
          </Link>
          <Link
            href="/signup"
            className="block w-full rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            Create New Account
          </Link>
        </div>
      </div>
    </div>
  )
}
