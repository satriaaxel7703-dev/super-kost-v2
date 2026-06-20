export function LandingFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-8 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden className="size-6 rounded-md bg-primary" />
          Super Kost
        </div>
        <p className="text-muted-foreground text-xs">
          © {year} Super Kost. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
