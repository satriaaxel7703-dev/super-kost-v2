"use client"

import * as React from "react"
import Image from "next/image"
import { Camera, Trash2, X } from "lucide-react"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import {
  useFileUpload,
  type UploadBucket,
  type UploadItem,
  type UploadMode,
} from "@/lib/hooks/use-file-upload"

type FileUploadProps = {
  mode: UploadMode
  bucket?: UploadBucket
  initialPaths?: string[]
  maxItems?: number
  accept?: string
  maxSizeBytes?: number
  label?: string
  helperText?: string
  onChange?: (items: UploadItem[]) => void
}

function SingleView({
  items,
  onAdd,
  onRemove,
  fallbackInitials,
  inputId,
  accept,
  error,
  clearError,
}: {
  items: UploadItem[]
  onAdd: (files: FileList | null) => void
  onRemove: (id: string) => void
  fallbackInitials: string
  inputId: string
  accept: string
  error: string | null
  clearError: () => void
}) {
  const current = items[0] ?? null

  return (
    <div className="flex flex-col items-center gap-3">
      <Avatar size="lg" className="size-24">
        {current ? (
          <AvatarImage
            src={current.previewUrl}
            alt="Foto"
            className="object-cover"
          />
        ) : null}
        <AvatarFallback className="bg-muted text-muted-foreground text-lg">
          {fallbackInitials || <Camera className="size-5" />}
        </AvatarFallback>
      </Avatar>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            clearError()
            document.getElementById(inputId)?.click()
          }}
        >
          <Camera />
          {current ? "Ganti Foto" : "Unggah Foto"}
        </Button>
        {current ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onRemove(current.id)}
          >
            <X />
            Hapus
          </Button>
        ) : null}
      </div>
      <Input
        id={inputId}
        type="file"
        accept={accept}
        onChange={(e) => onAdd(e.target.files)}
        className="hidden"
      />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}

function MultiView({
  items,
  maxItems,
  onAdd,
  onRemove,
  inputId,
  accept,
  error,
  clearError,
}: {
  items: UploadItem[]
  maxItems: number
  onAdd: (files: FileList | null) => void
  onRemove: (id: string) => void
  inputId: string
  accept: string
  error: string | null
  clearError: () => void
}) {
  const [pendingRemoveId, setPendingRemoveId] = React.useState<string | null>(
    null
  )
  const pendingItem = items.find((i) => i.id === pendingRemoveId) ?? null

  const canAdd = items.length < maxItems

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="group bg-muted relative aspect-square overflow-hidden rounded-md border"
          >
            <Image
              src={item.previewUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 768px) 33vw, 200px"
            />
            <button
              type="button"
              aria-label="Hapus foto"
              onClick={() => setPendingRemoveId(item.id)}
              className={cn(
                "absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white",
                "opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
              )}
            >
              <Trash2 className="size-3" />
            </button>
          </div>
        ))}
        {canAdd ? (
          <button
            type="button"
            onClick={() => {
              clearError()
              document.getElementById(inputId)?.click()
            }}
            className="border-muted-foreground/30 bg-muted/30 text-muted-foreground hover:border-primary hover:text-primary flex aspect-square flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed text-xs transition"
          >
            <Camera className="size-4" />
            Tambah
          </button>
        ) : null}
      </div>
      <Input
        id={inputId}
        type="file"
        accept={accept}
        multiple
        onChange={(e) => onAdd(e.target.files)}
        className="hidden"
      />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}

      <AlertDialog
        open={!!pendingItem}
        onOpenChange={(open) => {
          if (!open) setPendingRemoveId(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus foto ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Foto akan dihapus dari daftar. File di storage tidak ikut
              terhapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingItem) onRemove(pendingItem.id)
                setPendingRemoveId(null)
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function FileUpload({
  mode,
  bucket,
  initialPaths,
  maxItems,
  accept,
  maxSizeBytes,
  label,
  helperText,
  onChange,
}: FileUploadProps) {
  const upload = useFileUpload({
    mode,
    initialPaths,
    maxItems,
    accept,
    maxSizeBytes,
    bucket,
  })

  const inputId = React.useId()
  const fallbackInitials = ""

  const onChangeRef = React.useRef(onChange)
  React.useEffect(() => {
    onChangeRef.current = onChange
  })

  React.useEffect(() => {
    onChangeRef.current?.(upload.items)
  }, [upload.items])

  return (
    <div className="space-y-2">
      {label ? (
        <div className="space-y-0.5">
          <p className="text-sm font-medium">{label}</p>
          {helperText ? (
            <p className="text-muted-foreground text-xs">{helperText}</p>
          ) : null}
        </div>
      ) : null}
      {mode === "single" ? (
        <SingleView
          items={upload.items}
          onAdd={upload.add}
          onRemove={upload.remove}
          fallbackInitials={fallbackInitials}
          inputId={inputId}
          accept={accept ?? "image/jpeg,image/png,image/webp"}
          error={upload.error}
          clearError={upload.clearError}
        />
      ) : (
        <MultiView
          items={upload.items}
          maxItems={maxItems ?? 5}
          onAdd={upload.add}
          onRemove={upload.remove}
          inputId={inputId}
          accept={accept ?? "image/jpeg,image/png,image/webp"}
          error={upload.error}
          clearError={upload.clearError}
        />
      )}
    </div>
  )
}
