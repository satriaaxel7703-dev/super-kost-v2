"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm, Controller, useWatch } from "react-hook-form"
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

import { LocationPicker } from "./location-picker"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  FASILITAS_UMUM_PRESET,
  PERATURAN_PRESET,
} from "@/lib/facilities"
import { KOTA_LIST, parseAddressFromNominatim } from "@/lib/kota"
import { useGeocodeCity, type NominatimResult } from "@/lib/hooks/use-nominatim"
import {
  defaultKosValues,
  kosSchema,
  type KosValues,
} from "@/lib/validations/kos"
import {
  submitKosForm,
  type SubmitKosInput,
} from "@/components/features/dashboard/kos/actions"

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-semibold tracking-tight">{children}</h3>
}

export type KosFormInitialValues = {
  kosId: string
  fields: KosValues
  fasilitas: string[]
  peraturan: string[]
}

type KosFormProps = {
  mode: "create" | "edit"
  namaPemilik: string
  waPemilik: string
  initialValues?: KosFormInitialValues
}

function KosForm({ mode, namaPemilik, waPemilik, initialValues }: KosFormProps) {
  const router = useRouter()
  const [isSaving, startSaving] = React.useTransition()
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const [fasilitas, setFasilitas] = React.useState<string[]>(
    initialValues?.fasilitas ?? []
  )
  const [peraturan, setPeraturan] = React.useState<string[]>(
    initialValues?.peraturan ?? []
  )

  const form = useForm<KosValues>({
    resolver: zodResolver(kosSchema) as Resolver<KosValues>,
    defaultValues: initialValues?.fields ?? {
      ...defaultKosValues,
      nama_pemilik: namaPemilik,
      wa_pemilik: waPemilik,
    },
  })

  // Subscribe to form values for LocationPicker via useWatch (RHF-recommended
  // pattern for passing watched values to child components — avoids the
  // `react-hooks/incompatible-library` rule on direct `form.watch()` calls
  // during render).
  const watchedLongitude = useWatch({ control: form.control, name: "longitude" })
  const watchedAlamat = useWatch({ control: form.control, name: "alamat" })
  const watchedKota = useWatch({ control: form.control, name: "kota" })
  const geocodedKota = useGeocodeCity(watchedKota ?? "")

  // Capture first-render value once. In edit mode, the form pre-fills with
  // existing kota on mount — we don't want to overwrite the existing precise
  // lat/lng. In create mode, default is ""; selecting a kota moves the map.
  const initialKotaRef = React.useRef(watchedKota)

  React.useEffect(() => {
    if (watchedKota === initialKotaRef.current) return
    if (geocodedKota.latitude === null || geocodedKota.longitude === null) return
    form.setValue("latitude", String(geocodedKota.latitude), {
      shouldDirty: true,
      shouldValidate: true,
    })
    form.setValue("longitude", String(geocodedKota.longitude), {
      shouldDirty: true,
      shouldValidate: true,
    })
  }, [
    watchedKota,
    geocodedKota.latitude,
    geocodedKota.longitude,
    form,
  ])

  // ADR-25 + autofill: parse displayName Nominatim → update alamat + kota.
  // Dipanggil saat user klik hasil search ATAU saat marker Leaflet di-drag.
  const handleResolveLocation = React.useCallback(
    (result: NominatimResult) => {
      const parsed = parseAddressFromNominatim(result.displayName)
      if (parsed.alamat) {
        form.setValue("alamat", parsed.alamat, {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
      if (parsed.kota) {
        form.setValue("kota", parsed.kota, {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
    },
    [form]
  )

  async function onSubmit(values: KosValues) {
    setSubmitError(null)

    if (!values.tipe) {
      form.setError("tipe", { message: "Pilih tipe kos." })
      return
    }

    const input: SubmitKosInput = {
      mode,
      fields: values,
      fasilitas,
      peraturan,
      ...(mode === "edit" && initialValues ? { kosId: initialValues.kosId } : {}),
    }

    startSaving(async () => {
      const result = await submitKosForm(input)
      if (!result.ok) {
        setSubmitError(result.error)
        return
      }
      toast.success(
        mode === "create"
          ? "Kos berhasil didaftarkan."
          : "Perubahan berhasil disimpan."
      )
      router.push("/dashboard/kos")
      router.refresh()
    })
  }

  const title = mode === "create" ? "Tambah Kos" : "Edit Kos"
  const description =
    mode === "create"
      ? "Daftarkan properti kos Anda untuk mulai menerima pemesanan."
      : "Perbarui informasi kos Anda."
  const submitLabel = mode === "create" ? "Daftarkan Kos" : "Simpan Perubahan"
  const submittingLabel = "Menyimpan..."

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-8"
          >
            <div className="grid gap-4">
              <SectionTitle>Informasi Kos</SectionTitle>

              <FormField
                control={form.control}
                name="nama_kos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Kos</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Contoh: Kos Mawar Indah"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tipe"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipe</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-wrap gap-4"
                      >
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="putra" id="tipe-putra" />
                          <Label htmlFor="tipe-putra">Putra</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="putri" id="tipe-putri" />
                          <Label htmlFor="tipe-putri">Putri</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="campur" id="tipe-campur" />
                          <Label htmlFor="tipe-campur">Campur</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="alamat"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alamat</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Jalan, nomor, kelurahan, kecamatan"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="kota"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kota</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Pilih kota" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {KOTA_LIST.map((kota) => (
                          <SelectItem key={kota} value={kota}>
                            {kota}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4">
              <SectionTitle>Lokasi (Opsional)</SectionTitle>

              <Controller
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <LocationPicker
                    latitude={field.value ? Number(field.value) : null}
                    longitude={watchedLongitude ? Number(watchedLongitude) : null}
                    address={watchedAlamat}
                    onChange={(lat, lng) => {
                      field.onChange(String(lat))
                      form.setValue("longitude", String(lng), {
                        shouldValidate: true,
                      })
                    }}
                    onSelectResult={handleResolveLocation}
                    onReverseResult={handleResolveLocation}
                  />
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="latitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Latitude</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="-6.914744"
                          readOnly
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="longitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Longitude</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="107.609810"
                          readOnly
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid gap-4">
              <SectionTitle>Kontak Pemilik</SectionTitle>
              <p className="text-muted-foreground -mt-2 text-xs">
                Otomatis dari profil Anda, bisa diubah jika nama bisnis berbeda.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="nama_pemilik"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Pemilik</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Contoh: Budi Santoso"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="wa_pemilik"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>No. WhatsApp</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          inputMode="numeric"
                          placeholder="081234567890"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid gap-4">
              <SectionTitle>Pembayaran</SectionTitle>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="rekening_bank"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Bank</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="BCA / BRI / Mandiri / ..."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nomor_rekening"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nomor Rekening</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          inputMode="numeric"
                          placeholder="1234567890"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="atas_nama"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Atas Nama</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Nama di rekening"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-6">
              <SectionTitle>Fasilitas & Peraturan</SectionTitle>

              <PresetTagsInput
                id="fasilitas_umum"
                label="Fasilitas Umum"
                preset={FASILITAS_UMUM_PRESET}
                items={fasilitas}
                setItems={setFasilitas}
                customPlaceholder="cth: Kolam renang, gym, ..."
              />

              <PresetTagsInput
                id="peraturan_lainnya"
                label="Peraturan Lainnya"
                preset={PERATURAN_PRESET}
                items={peraturan}
                setItems={setPeraturan}
                customPlaceholder="cth: Wajib membawa KTP, ..."
              />
            </div>

            {submitError && (
              <p role="alert" className="text-xs/relaxed text-destructive">
                {submitError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" asChild>
                <Link href="/dashboard/kos">Batal</Link>
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && (
                  <Loader2 data-icon="inline-start" className="animate-spin" />
                )}
                {isSaving ? submittingLabel : submitLabel}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export { KosForm }
