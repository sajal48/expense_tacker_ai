import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { signOut } from '@/app/actions/auth'

async function handleSignOut() {
  'use server'
  await signOut()
}

interface AppHeaderProps {
  title: string
  description?: string
  showBackButton?: boolean
  backHref?: string
  userEmail: string
  showAvatar?: boolean
  actions?: React.ReactNode
  variant?: 'default' | 'sticky'
}

export async function AppHeader({
  title,
  description,
  showBackButton = false,
  backHref = '/dashboard',
  userEmail,
  showAvatar = false,
  actions,
  variant = 'default',
}: AppHeaderProps) {
  // Get user initials for avatar
  const userInitials = userEmail?.slice(0, 2).toUpperCase() || 'U'

  const headerClass = variant === 'sticky'
    ? 'sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'
    : 'border-b border-border'

  return (
    <header className={headerClass}>
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Left side - Title/Description */}
          <div className="flex items-center gap-4">
            {showBackButton && (
              <Button variant="ghost" size="icon" asChild>
                <Link href={backHref}>
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
            )}
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
              )}
            </div>
          </div>

          {/* Right side - Actions, User info, Sign out */}
          <div className="flex items-center gap-3">
            {/* Custom actions (e.g., Add Expense button, Analytics link) */}
            {actions}

            {/* User info */}
            {showAvatar ? (
              <>
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  {userEmail}
                </span>
                <Avatar>
                  <AvatarFallback>{userInitials}</AvatarFallback>
                </Avatar>
              </>
            ) : (
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {userEmail}
              </span>
            )}

            {/* Sign out button */}
            <form action={handleSignOut}>
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </div>
    </header>
  )
}
