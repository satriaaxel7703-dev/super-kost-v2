"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm, Controller } from "react-hook-form"
import type { Resolver } from "react-hook-form"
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
import { Label } from "@/components/ui/label"
import { PresetTagsInput } from "@/components/shared/preset-tags-input"
import { FileUpload } from "@/components/shared/file-upload"
import type { UploadItem } from "@/lib/hooks/use-file-upload"

import {
  FASILITAS_KAMAR_PRESET,
  FASILITAS_KM_PRESET,
} from "@/lib/facilities"
import {
  defaultKamarValues,
  kamarSchema,
  type KamarValues,
} from "@/lib/validations/kamar"
import {
  submitKamarForm,
  type SubmitKamarInput,
} from "@/components/features/dashboard/kamar/actions"

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-semibold tracking-tight">{children}</h3>
}

function KamarForm({ kosId }: { kosId: string }) {
  const router = useRouter()
  const [isSaving, startSaving] = React.useTransition()
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const [fasilitasKamar, setFasilitasKamar] = React.useState<string[]>([])
  const [fasilitasKm, setFasilitasKm] = React.useState<string[]>([])
  const [fotoItems, setFotoItems] = React.useState<UploadItem[]>([])

  const form = useForm<KamarValues>({
    resolver: zodResolver(kamarSchema) as Resolver<KamarValues>,
    defaultValues: {
      ...defaultKamarValues,
      harga: 0,
      ukuran_panjang: 0,
      ukuran_lebar: 0,
    },
  })

  async function onSubmit(values: KamarValues) {
    setSubmitError(null)
    const pendingFoto = fotoItems
      .filter((i) => i.file)
      .map((i) => ({ id: i.id, file: i.file as File }))

    const input: SubmitKamarInput = {
      mode: "create",
      kosId,
      fields: {
        ...values,
        fasilitas_kamar: fasilitasKamar,
        fasilitas_km: fasilitasKm,
      },
      fotoItems: pendingFoto,
    }

    startSaving(async () => {
      const result = await submitKamarForm(input)
      if (!result.ok) {
        setSubmitError(result.error)
        return
      }
      toast.success("Kamar berhasil ditambahkan.")
      router.push(`/dashboard/kos/${kosId}`)
      router.refresh()
    })
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Tambah Kamar</CardTitle>
        <CardDescription>
          Tambah kamar baru untuk kos Anda.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-8"
          >
            <div className="grid gap-4">
              <SectionTitle>Informasi Kamar</SectionTitle>

              <FormField
                control={form.control}
                name="nama_kamar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Kamar</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Contoh: Kamar A1"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="harga"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Harga / Bulan (Rp)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          inputMode="numeric"
                          placeholder="1500000"
                          value={field.value || ""}
                          onChange={(e) =>
                            field.onChange(e.target.valueAsNumber || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Controller
                  control={form.control}
                  name="include_listrik"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Listrik</FormLabel>
                      <FormControl>
                        <div className="flex h-9 items-center gap-2">
                          <input
                            id="include_listrik"
                            type="checkbox"
                            checked={field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            className="size-4 rounded border-gray-300"
                          />
                          <Label htmlFor="include_listrik">
                            Sudah termasuk listrik
                          </Label>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="ukuran_panjang"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ukuran Panjang (m)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          step="0.1"
                          inputMode="decimal"
                          placeholder="3.0"
                          value={field.value || ""}
                          onChange={(e) =>
                            field.onChange(e.target.valueAsNumber || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="ukuran_lebar"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ukuran Lebar (m)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          step="0.1"
                          inputMode="decimal"
                          placeholder="3.0"
                          value={field.value || ""}
                          onChange={(e) =>
                            field.onChange(e.target.valueAsNumber || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid gap-4">
              <SectionTitle>Deskripsi</SectionTitle>

              <FormField
                control={form.control}
                name="deskripsi"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deskripsi Kamar</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        rows={4}
                        placeholder="Jelaskan kondisi kamar, view, pencahayaan, dll."
                        className="border-input bg-transparent ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-20 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-6">
              <SectionTitle>Fasilitas</SectionTitle>

              <PresetTagsInput
                id="fasilitas_kamar"
                label="Fasilitas Kamar"
                preset={FASILITAS_KAMAR_PRESET}
                items={fasilitasKamar}
                setItems={setFasilitasKamar}
                customPlaceholder="cth: Meja kerja, ..."
              />

              <PresetTagsInput
                id="fasilitas_km"
                label="Fasilitas Kamar Mandi"
                preset={FASILITAS_KM_PRESET}
                items={fasilitasKm}
                setItems={setFasilitasKm}
                customPlaceholder="cth: Shower air panas, ..."
              />
            </div>

            <div className="grid gap-4">
              <SectionTitle>Foto Kamar</SectionTitle>
              <p className="text-muted-foreground -mt-2 text-xs">
                Maksimal 10 foto. Foto pertama akan jadi foto utama di listing.
              </p>
              <FileUpload
                mode="multi"
                bucket="kamar-foto"
                maxItems={10}
                maxSizeBytes={2 * 1024 * 1024}
                onChange={setFotoItems}
              />
            </div>

            {submitError && (
              <p role="alert" className="text-xs/relaxed text-destructive">
                {submitError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" asChild>
                <Link href={`/dashboard/kos/${kosId}`}>Batal</Link>
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && (
                  <Loader2 data-icon="inline-start" className="animate-spin" />
                )}
                {isSaving ? "Menyimpan..." : "Daftarkan Kamar"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export { KamarForm }
