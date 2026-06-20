"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

import { useProfileLoader } from "@/components/features/user/profile/hooks/use-profile"
import { FileUpload } from "@/components/shared/file-upload"
import { type UploadItem } from "@/lib/hooks/use-file-upload"
import {
  profileSchema,
  defaultProfileValues,
  type ProfileValues,
} from "@/lib/validations/profile"
import {
  submitProfileForm,
  type SubmitProfileInput,
} from "@/components/features/user/profile/actions"

function ProfileForm() {
  const router = useRouter()
  const pathname = usePathname()
  const { isLoading, loadProfile } = useProfileLoader()

  const [isSaving, startSaving] = React.useTransition()
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const [isEditing, setIsEditing] = React.useState(false)
  const [avatarItems, setAvatarItems] = React.useState<UploadItem[]>([])
  const [fotoUrl, setFotoUrl] = React.useState<string | null>(null)

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: defaultProfileValues,
  })

  React.useEffect(() => {
    loadProfile(form).then(({ hadExisting, fotoUrl: loadedFotoUrl }) => {
      setIsEditing(hadExisting)
      setFotoUrl(loadedFotoUrl)
    })
  }, [form, loadProfile])

  async function onSubmit(values: ProfileValues) {
    setSubmitError(null)

    const pendingItem = avatarItems.find((i) => i.file) ?? null
    const pendingFoto =
      pendingItem && pendingItem.file
        ? { id: pendingItem.id, file: pendingItem.file }
        : null
    const existingFotoUrl =
      avatarItems.find((i) => !i.file)?.previewUrl ?? null

    const input: SubmitProfileInput = {
      nama_lengkap: values.nama_lengkap,
      no_whatsapp: values.no_whatsapp ?? "",
      jenis_kelamin: (values.jenis_kelamin ?? "") as "L" | "P" | "",
      existingFotoUrl,
      pendingFoto,
    }

    startSaving(async () => {
      const result = await submitProfileForm(input)
      if (!result.ok) {
        setSubmitError(result.error)
        return
      }

      toast.success(
        isEditing
          ? "Profil berhasil diperbarui"
          : "Profil berhasil disimpan"
      )
      const target = pathname.startsWith("/dashboard") ? "/dashboard" : "/"
      router.push(target)
      router.refresh()
    })
  }

  if (isLoading) {
    return (
      <Card size="sm" className="w-full max-w-lg">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card size="sm" className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Lengkapi Profile</CardTitle>
        <CardDescription>
          Isi detail Anda untuk mulai memesan kamar.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            <FileUpload
              mode="single"
              bucket="profile-foto"
              label="Foto Profil"
              initialPaths={fotoUrl ? [fotoUrl] : []}
              onChange={setAvatarItems}
            />

            <FormField
              control={form.control}
              name="nama_lengkap"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Lengkap</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nama lengkap Anda"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="no_whatsapp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>No. WhatsApp</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="081234567890"
                      type="tel"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="jenis_kelamin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jenis Kelamin</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex gap-4"
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="L" id="jk-l" />
                        <Label htmlFor="jk-l">Laki-laki</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="P" id="jk-p" />
                        <Label htmlFor="jk-p">Perempuan</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {submitError && (
              <p role="alert" className="text-xs/relaxed text-destructive">
                {submitError}
              </p>
            )}

            <Button type="submit" disabled={isSaving}>
              {isSaving && (
                <Loader2 data-icon="inline-start" className="animate-spin" />
              )}
              {isSaving ? "Menyimpan..." : "Simpan Profil"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export { ProfileForm }
