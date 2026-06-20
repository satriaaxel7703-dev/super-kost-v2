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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import {
  resolvePostAuthRedirect,
  safeReturnUrl,
} from "@/lib/auth-redirect"

export function SignupForm({
  className,
  returnUrl,
  ...props
}: React.ComponentProps<"div"> & { returnUrl?: string }) {
  const router = useRouter()
  const [role, setRole] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirm-password") as string

    if (password !== confirmPassword) {
      setError("Kata sandi tidak cocok.")
      return
    }

    if (!role) {
      setError("Mohon pilih peran.")
      return
    }

    startTransition(async () => {
      const supabase = createClient()

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name, role },
        },
      })

      if (error) {
        setError(error.message)
        return
      }

      const dest = (() => {
        const validReturnUrl = safeReturnUrl(returnUrl)
        if (validReturnUrl) return validReturnUrl
        return null
      })() ?? (await resolvePostAuthRedirect("/profile"))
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
                <h1 className="text-2xl font-bold">Buat Akun Anda</h1>
                <p className="text-sm text-balance text-muted-foreground">
                  Isi formulir di bawah untuk membuat akun
                </p>
              </div>
              <Field>
                <FieldLabel htmlFor="role">Peran</FieldLabel>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id="role" className="w-full">
                    <SelectValue placeholder="Pilih peran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pencari">Pencari Kost</SelectItem>
                    <SelectItem value="pemilik">Pemilik Kost</SelectItem>
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Pencari kost bisa memesan kamar. Pemilik bisa mengelola kost
                  mereka.
                </FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="name">Nama Lengkap</FieldLabel>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Nama lengkap Anda"
                  required
                />
              </Field>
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
                <div className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="password">Kata Sandi</FieldLabel>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      required
                      autoComplete="new-password"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="confirm-password">
                      Konfirmasi
                    </FieldLabel>
                    <Input
                      id="confirm-password"
                      name="confirm-password"
                      type="password"
                      required
                      autoComplete="new-password"
                    />
                  </Field>
                </div>
                <FieldDescription>Minimal 8 karakter.</FieldDescription>
              </Field>
              {error ? (
                <p role="alert" className="text-xs/relaxed text-destructive">
                  {error}
                </p>
              ) : null}
              <Field>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Membuat akun..." : "Buat Akun"}
                </Button>
              </Field>
              <FieldDescription className="text-center">
                Sudah punya akun?{" "}
                <Link
                  href={
                    returnUrl
                      ? `/login?returnUrl=${encodeURIComponent(returnUrl)}`
                      : "/login"
                  }
                  className="underline underline-offset-4"
                >
                  Masuk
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
