"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import {
  resolvePostAuthRedirect,
  safeReturnUrl,
} from "@/lib/auth-redirect"

export function LoginForm({
  className,
  returnUrl,
  ...props
}: React.ComponentProps<"div"> & { returnUrl?: string }) {
  const router = useRouter()
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    startTransition(async () => {
      const supabase = createClient()

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
        return
      }

      const validReturnUrl = safeReturnUrl(returnUrl)
      const dest = validReturnUrl
        ? validReturnUrl
        : await resolvePostAuthRedirect("/")
      router.push(dest)
      router.refresh()
    })
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit} className="p-6 md:p-8">
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Masuk ke Akun Anda</h1>
                <p className="text-balance text-muted-foreground">
                  Masukkan email Anda untuk masuk ke akun
                </p>
              </div>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="nama@email.com"
                  required
                  autoComplete="email"
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Kata Sandi</FieldLabel>
                  <a
                    href="#"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Lupa kata sandi?
                  </a>
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                />
              </Field>
              {error ? (
                <p
                  role="alert"
                  className="text-destructive text-xs/relaxed"
                >
                  {error}
                </p>
              ) : null}
              <Field>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Sedang masuk..." : "Masuk"}
                </Button>
              </Field>
              <FieldDescription className="text-center">
                Belum punya akun?{" "}
                <Link
                  href={
                    returnUrl
                      ? `/register?returnUrl=${encodeURIComponent(returnUrl)}`
                      : "/register"
                  }
                  className="underline underline-offset-4"
                >
                  Daftar
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="relative hidden bg-muted md:block">
            <Image
              src="/images/auth.png"
              alt=""
              fill
              className="object-cover"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
