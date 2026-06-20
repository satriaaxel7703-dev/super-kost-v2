"use client"

import * as React from "react"

export type UploadBucket =
  | "profile-foto"
  | "kos-foto"
  | "kamar-foto"
  | "pembayaran-bukti"

export type UploadMode = "single" | "multi"

export type UploadItem = {
  id: string
  file: File | null
  previewUrl: string
  url: string | null
}

export type UseFileUploadOptions = {
  mode: UploadMode
  bucket?: UploadBucket
  initialPaths?: string[]
  maxItems?: number
  accept?: string
  maxSizeBytes?: number
}

export type UseFileUploadResult = {
  items: UploadItem[]
  add: (input: FileList | File[] | null | undefined) => void
  remove: (id: string) => void
  reset: () => void
  error: string | null
  clearError: () => void
}

export const MAX_PROFILE_FOTO_BYTES = 2 * 1024 * 1024
const DEFAULT_MAX_SIZE = MAX_PROFILE_FOTO_BYTES
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
])

function genId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function useFileUpload(
  opts: UseFileUploadOptions
): UseFileUploadResult {
  const {
    mode,
    initialPaths = [],
    maxItems = mode === "single" ? 1 : 5,
    maxSizeBytes = DEFAULT_MAX_SIZE,
  } = opts

  const [items, setItems] = React.useState<UploadItem[]>(() =>
    initialPaths.map((url) => ({
      id: genId(),
      file: null,
      previewUrl: url,
      url,
    }))
  )
  const [error, setError] = React.useState<string | null>(null)

  const validate = React.useCallback(
    (file: File): string | null => {
      if (!ALLOWED_TYPES.has(file.type)) {
        return "Format harus JPG, JPEG, PNG, atau WEBP."
      }
      if (file.size > maxSizeBytes) {
        return `Ukuran file maksimal ${Math.round(maxSizeBytes / 1024 / 1024)}MB.`
      }
      return null
    },
    [maxSizeBytes]
  )

  const add = React.useCallback(
    (input: FileList | File[] | null | undefined) => {
      setError(null)
      if (!input) return

      const files = Array.from(
        "length" in input ? Array.from(input) : input
      )
      if (files.length === 0) return

      const next: UploadItem[] = [...items]
      const firstError = validate(files[0])

      if (mode === "single") {
        if (firstError) {
          setError(firstError)
          return
        }
        const newItem: UploadItem = {
          id: genId(),
          file: files[0],
          previewUrl: URL.createObjectURL(files[0]),
          url: null,
        }
        setItems([newItem])
        return
      }

      const accepted: UploadItem[] = []
      let firstReject: string | null = null
      for (const f of files) {
        if (next.length + accepted.length >= maxItems) {
          firstReject = firstReject ?? `Maksimal ${maxItems} foto.`
          break
        }
        const err = validate(f)
        if (err) {
          firstReject = firstReject ?? err
          continue
        }
        accepted.push({
          id: genId(),
          file: f,
          previewUrl: URL.createObjectURL(f),
          url: null,
        })
      }

      if (accepted.length === 0 && firstReject) {
        setError(firstReject)
        return
      }
      if (firstReject) {
        setError(firstReject)
      }
      setItems([...next, ...accepted])
    },
    [items, maxItems, mode, validate]
  )

  const remove = React.useCallback((id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id)
      if (target?.file && target.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl)
      }
      if (mode === "single") return []
      return prev.filter((i) => i.id !== id)
    })
  }, [mode])

  const reset = React.useCallback(() => {
    setItems(
      initialPaths.map((url) => ({
        id: genId(),
        file: null,
        previewUrl: url,
        url,
      }))
    )
    setError(null)
  }, [initialPaths])

  const clearError = React.useCallback(() => setError(null), [])

  React.useEffect(() => {
    return () => {
      for (const item of items) {
        if (item.file && item.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(item.previewUrl)
        }
      }
    }
  }, [items])

  return { items, add, remove, reset, error, clearError }
}
