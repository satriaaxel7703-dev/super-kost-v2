"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Check, Monitor, Moon, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"

// Issue #26: theme toggle (Light / Dark / System). Pakai next-themes.
// DropdownMenu (3 opsi) lebih fleksibel dari simple icon toggle karena
// user bisa pilih "System" (auto ikut OS).
//
// SSR: resolvedTheme null di server, jadi render Skeleton sampai mounted
// untuk hindari hydration mismatch.

type ThemeValue = "light" | "dark" | "system"

const THEME_OPTIONS: { value: ThemeValue; label: string; icon: typeof Sun }[] =
  [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ]

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // next-themes idiom: defer resolvedTheme read sampai client mount.
  /* eslint-disable react-hooks/set-state-in-effect */
  React.useEffect(() => {
    setMounted(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!mounted) {
    return <Skeleton className="size-9 rounded-full" />
  }

  // Pakai icon sesuai theme yang lagi aktif (resolvedTheme), bukan setting.
  const ActiveIcon =
    resolvedTheme === "dark" ? Moon : Sun

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Ubah tema"
          className="rounded-full"
        >
          <ActiveIcon className="size-4" />
          <span className="sr-only">Ubah tema</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6}>
        {THEME_OPTIONS.map((opt) => {
          const Icon = opt.icon
          const isActive = theme === opt.value
          return (
            <DropdownMenuItem
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              className="cursor-pointer"
            >
              <Icon className="size-4" />
              <span>{opt.label}</span>
              {isActive ? (
                <Check className="ml-auto size-4 opacity-70" />
              ) : null}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
